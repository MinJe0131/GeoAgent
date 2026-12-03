
import json
import ezdxf
from pathlib import Path
from pyproj import Transformer
import sys


# =========================================
# CAD 파일 및 원본 좌표계 설정
# =========================================

if len(sys.argv) != 3:
    print("사용법: python dxf_to_geojson.py 파일명.dxf 원본좌표계")
    print("예시: python dxf_to_geojson.py test_survey.dxf EPSG:4326")
    sys.exit(1)

INPUT_FILE = sys.argv[1]
SOURCE_CRS = sys.argv[2]

OUTPUT_FILE = str(
    Path(INPUT_FILE).with_suffix(".geojson")
)

TARGET_CRS = "EPSG:4326"


transformer = Transformer.from_crs(
    SOURCE_CRS,
    TARGET_CRS,
    always_xy=True
)

doc = ezdxf.readfile(INPUT_FILE)
msp = doc.modelspace()

features = []



def convert_point(x, y):
    lon, lat = transformer.transform(x, y)

    if not (
        -180 <= lon <= 180 and
        -90 <= lat <= 90
    ):
        raise ValueError(
            f"좌표 변환 결과가 유효 범위를 벗어났어: {lon}, {lat}"
        )

    return [lon, lat]


def add_feature(geometry, entity):
    features.append({
        "type": "Feature",
        "properties": {
            "name": f"CAD {entity.dxftype()}",
            "cad_type": entity.dxftype(),
            "cad_layer": entity.dxf.layer,
            "source_file": INPUT_FILE
        },
        "geometry": geometry
    })


# =========================================
# CAD 도형 변환
# =========================================

for entity in msp:

    entity_type = entity.dxftype()

    if entity_type == "POINT":
        p = entity.dxf.location

        geometry = {
            "type": "Point",
            "coordinates": convert_point(p.x, p.y)
        }

        add_feature(geometry, entity)

    elif entity_type == "LINE":
        start = entity.dxf.start
        end = entity.dxf.end

        geometry = {
            "type": "LineString",
            "coordinates": [
                convert_point(start.x, start.y),
                convert_point(end.x, end.y)
            ]
        }

        add_feature(geometry, entity)

    elif entity_type == "LWPOLYLINE":
        points = [
            convert_point(x, y)
            for x, y in entity.get_points("xy")
        ]

        if len(points) < 2:
            continue

        if entity.closed and len(points) >= 3:
            if points[0] != points[-1]:
                points.append(points[0])

            geometry = {
                "type": "Polygon",
                "coordinates": [points]
            }
        else:
            geometry = {
                "type": "LineString",
                "coordinates": points
            }

        add_feature(geometry, entity)


# =========================================
# GeoJSON 파일 저장
# =========================================

geojson = {
    "type": "FeatureCollection",
    "features": features
}

Path(OUTPUT_FILE).write_text(
    json.dumps(geojson, ensure_ascii=False, indent=2),
    encoding="utf-8"
)

print("CAD → GeoJSON 변환 완료!")
print(f"입력: {INPUT_FILE}")
print(f"출력: {OUTPUT_FILE}")
print(f"변환된 객체: {len(features)}개")
