import json
import os
import subprocess
import sys
import xml.etree.ElementTree as ET


def get_media_info(video_path: str) -> dict:
    cmd = [
        "ffprobe",
        "-v",
        "error",
        "-select_streams",
        "v:0",
        "-show_entries",
        "stream=width,height,r_frame_rate,nb_frames",
        "-show_entries",
        "format=duration",
        "-of",
        "json",
        video_path,
    ]
    res = subprocess.run(cmd, capture_output=True, text=True, check=True)
    data = json.loads(res.stdout)
    stream = data["streams"][0]
    fmt = data["format"]

    num, den = map(int, stream["r_frame_rate"].split("/"))
    fps = round(num / den) if den else 30
    duration_sec = float(fmt.get("duration", 0.0))
    total_frames = int(round(duration_sec * fps))

    return {
        "width": int(stream["width"]),
        "height": int(stream["height"]),
        "fps": fps,
        "duration_sec": duration_sec,
        "total_frames": total_frames,
    }


def sec_to_frames(sec: float, fps: int) -> int:
    return max(0, int(round(sec * fps)))


def build_fcp_xml(edl_path: str, video_path: str, out_xml_path: str) -> None:
    with open(edl_path, "r", encoding="utf-8") as f:
        edl = json.load(f)

    abs_video_path = os.path.abspath(video_path)
    file_url = "file://localhost" + (
        abs_video_path.replace("\\", "/")
        if abs_video_path.startswith("/")
        else "/" + abs_video_path.replace("\\", "/")
    )
    clip_name = os.path.basename(abs_video_path)
    info = get_media_info(abs_video_path)
    fps = info["fps"]
    width = info["width"]
    height = info["height"]
    src_duration_frames = info["total_frames"]

    segments = edl.get("segments", [])
    timeline_cursor = 0

    xmeml = ET.Element("xmeml", version="4")
    sequence = ET.SubElement(xmeml, "sequence")
    ET.SubElement(sequence, "name").text = edl.get("sequence_name", "Reels_Auto_Cut")
    ET.SubElement(sequence, "duration").text = str(
        sum(
            max(1, sec_to_frames(s["end"], fps) - sec_to_frames(s["start"], fps))
            for s in segments
        )
    )

    rate = ET.SubElement(sequence, "rate")
    ET.SubElement(rate, "timebase").text = str(fps)
    ET.SubElement(rate, "ntsc").text = "FALSE"

    media = ET.SubElement(sequence, "media")
    video = ET.SubElement(media, "video")

    fmt = ET.SubElement(video, "format")
    sc = ET.SubElement(fmt, "samplecharacteristics")
    s_rate = ET.SubElement(sc, "rate")
    ET.SubElement(s_rate, "timebase").text = str(fps)
    ET.SubElement(s_rate, "ntsc").text = "FALSE"
    ET.SubElement(sc, "width").text = str(width)
    ET.SubElement(sc, "height").text = str(height)
    ET.SubElement(sc, "pixelaspectratio").text = "square"
    ET.SubElement(sc, "anamorphic").text = "FALSE"

    track = ET.SubElement(video, "track")

    for idx, seg in enumerate(segments, start=1):
        in_f = sec_to_frames(float(seg["start"]), fps)
        out_f = sec_to_frames(float(seg["end"]), fps)
        if out_f <= in_f:
            continue

        dur_f = out_f - in_f
        rec_start = timeline_cursor
        rec_end = timeline_cursor + dur_f
        timeline_cursor = rec_end

        clipitem = ET.SubElement(track, "clipitem", id=f"clip-{idx}")
        ET.SubElement(clipitem, "name").text = clip_name
        ET.SubElement(clipitem, "enabled").text = "TRUE"
        ET.SubElement(clipitem, "duration").text = str(dur_f)

        c_rate = ET.SubElement(clipitem, "rate")
        ET.SubElement(c_rate, "timebase").text = str(fps)
        ET.SubElement(c_rate, "ntsc").text = "FALSE"

        ET.SubElement(clipitem, "start").text = str(rec_start)
        ET.SubElement(clipitem, "end").text = str(rec_end)
        ET.SubElement(clipitem, "in").text = str(in_f)
        ET.SubElement(clipitem, "out").text = str(out_f)

        file_el = ET.SubElement(clipitem, "file", id="file-1")
        ET.SubElement(file_el, "name").text = clip_name
        ET.SubElement(file_el, "pathurl").text = file_url
        f_rate = ET.SubElement(file_el, "rate")
        ET.SubElement(f_rate, "timebase").text = str(fps)
        ET.SubElement(f_rate, "ntsc").text = "FALSE"
        ET.SubElement(file_el, "duration").text = str(src_duration_frames)

        f_media = ET.SubElement(file_el, "media")
        f_vid = ET.SubElement(f_media, "video")
        f_sc = ET.SubElement(f_vid, "samplecharacteristics")
        ET.SubElement(f_sc, "width").text = str(width)
        ET.SubElement(f_sc, "height").text = str(height)

        # Agar segmentda punch-in zoom (masalan 112%) belgilangan bo'lsa, Scale parametrini yozadi
        scale_val = float(seg.get("scale", 100.0))
        if abs(scale_val - 100.0) > 0.1:
            filt = ET.SubElement(clipitem, "filter")
            eff = ET.SubElement(filt, "effect")
            ET.SubElement(eff, "name").text = "Basic Motion"
            ET.SubElement(eff, "effectid").text = "basic motion"
            ET.SubElement(eff, "effectcategory").text = "motion"
            ET.SubElement(eff, "effecttype").text = "motion"
            ET.SubElement(eff, "mediatype").text = "video"
            param = ET.SubElement(eff, "parameter", authoringApp="ClaudeReels")
            ET.SubElement(param, "parameterid").text = "scale"
            ET.SubElement(param, "name").text = "Scale"
            ET.SubElement(param, "value").text = str(scale_val)

    audio = ET.SubElement(media, "audio")
    a_track = ET.SubElement(audio, "track")
    a_cursor = 0
    for idx, seg in enumerate(segments, start=1):
        in_f = sec_to_frames(float(seg["start"]), fps)
        out_f = sec_to_frames(float(seg["end"]), fps)
        if out_f <= in_f:
            continue
        dur_f = out_f - in_f

        acl = ET.SubElement(a_track, "clipitem", id=f"aclip-{idx}")
        ET.SubElement(acl, "name").text = clip_name
        ET.SubElement(acl, "enabled").text = "TRUE"
        ET.SubElement(acl, "duration").text = str(dur_f)

        ar = ET.SubElement(acl, "rate")
        ET.SubElement(ar, "timebase").text = str(fps)
        ET.SubElement(ar, "ntsc").text = "FALSE"

        ET.SubElement(acl, "start").text = str(a_cursor)
        ET.SubElement(acl, "end").text = str(a_cursor + dur_f)
        ET.SubElement(acl, "in").text = str(in_f)
        ET.SubElement(acl, "out").text = str(out_f)
        ET.SubElement(acl, "file", id="file-1")
        a_cursor += dur_f

    os.makedirs(os.path.dirname(os.path.abspath(out_xml_path)), exist_ok=True)
    tree = ET.ElementTree(xmeml)
    ET.indent(tree, space="  ")
    tree.write(out_xml_path, encoding="utf-8", xml_declaration=True)
    print(f"XML tayyor: {out_xml_path} | Kesimlar soni: {len(segments)} | FPS: {fps}")


if __name__ == "__main__":
    if len(sys.argv) < 4:
        print("Foydalanish: python build_xml.py output/edl.json input/raw.mp4 output/timeline.xml")
        sys.exit(1)
    build_fcp_xml(sys.argv[1], sys.argv[2], sys.argv[3])
