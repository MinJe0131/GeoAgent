
import ezdxf

# 새 DXF 도면 생성
doc = ezdxf.new("R2010")
msp = doc.modelspace()

# 레이어 생성
doc.layers.new("SURVEY_POINT", dxfattribs={"color": 1})
doc.layers.new("SURVEY_LINE", dxfattribs={"color": 2})
doc.layers.new("BOUNDARY", dxfattribs={"color": 4})

# 테스트 좌표: 경도, 위도
# 이 테스트 DXF는 EPSG:4326 좌표를 사용한다고 명시적으로 가정
p1 = (128.600, 35.870)
p2 = (128.605, 35.870)

# 측량점 2개
msp.add_point(p1, dxfattribs={"layer": "SURVEY_POINT"})
msp.add_point(p2, dxfattribs={"layer": "SURVEY_POINT"})

# 측량선
msp.add_line(
    p1, p2,
    dxfattribs={"layer": "SURVEY_LINE"}
)

# 테스트 경계선
boundary = [
    (128.600, 35.868),
    (128.605, 35.868),
    (128.605, 35.872),
    (128.600, 35.872)
]

msp.add_lwpolyline(
    boundary,
    close=True,
    dxfattribs={"layer": "BOUNDARY"}
)

# 파일 저장
doc.saveas("test_survey.dxf")

print("테스트 CAD 도면 생성 완료!")
print("파일명: test_survey.dxf")
