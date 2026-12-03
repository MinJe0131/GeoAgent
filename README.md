
# GeoAgent

### 규칙 기반 Workflow를 활용한 GIS 공간정보 분석·관리 시스템

GeoAgent는 VWorld 지도와 GeoJSON, CAD 도면을 연동하여
공간정보 검색, 분석, 레이어 제어 및 보고서 생성을 지원하는
웹 기반 GIS Workflow 프로토타입입니다.

## 1. 개발 배경

현장 측량 자료와 GIS 공간정보는 서로 다른 프로그램이나
파일 형식으로 관리되는 경우가 있습니다.

GeoAgent는 이러한 데이터를 하나의 지도에서 시각화하고,
명령어 기반으로 반복적인 공간정보 처리 작업을
수행할 수 있도록 개발했습니다.

## 2. 주요 기능

- VWorld 배경지도 및 지적경계 표시
- GeoJSON 다중 파일 업로드 및 레이어 관리
- 소하천 공간정보 검색 및 통계 분석
- 규칙 기반 명령어를 통한 지도 레이어 제어
- 업로드 공간정보 검색 및 기본 품질 검사
- CAD DXF 파일의 GeoJSON 변환
- CAD 레이어별 통계 분석 및 표시 제어
- 소하천 검색 결과 CSV 다운로드
- 공간정보 조사보고서 생성 및 PDF 저장

## 3. 사용 기술

| 구분 | 기술 |
|---|---|
| Frontend | HTML, CSS, JavaScript |
| GIS | OpenLayers, VWorld |
| Backend | Python, FastAPI |
| CAD | ezdxf, pyproj |
| Data | GeoJSON, DXF, CSV |
| Workflow | 규칙 기반 명령어 분류 및 실행 |

## 4. 수업 기술 적용

### Workflow 및 Routing

수업에서 배운 Workflow와 Routing 개념을 적용했습니다.

사용자가 명령어를 입력하면 시스템은 키워드와
조건을 확인하여 적절한 GIS 기능으로 분기합니다.

예시:

사용자: "CAD 레이어 분석해줘"

1. 사용자 명령어 입력
2. 명령어 및 키워드 확인
3. CAD 분석 기능으로 Routing
4. CAD 레이어별 객체 수 집계
5. GeoAgent 채팅창에 결과 반환

현재 시스템은 사전에 정의된 규칙을 사용하는
Workflow 방식으로 구현되어 있습니다.

LLM 기반 자율 AI Agent, MCP 또는 RAG는
현재 실행 버전에 포함되어 있지 않습니다.

## 5. 시스템 구조

사용자
  ↓
GeoAgent 웹 인터페이스
  ↓
JavaScript 명령 처리
  ├─ 프론트엔드 GIS 기능 직접 실행
  └─ FastAPI 서버 요청
       ↓
     규칙 기반 명령 해석
       ↓
     실행 명령 반환
       ↓
OpenLayers 지도 제어 및 분석 결과 출력

## 6. 프로젝트 실행 방법

### 필수 환경

- Python
- 웹 브라우저
- 인터넷 연결
- VWorld API 사용을 위한 인증 설정

### Python 패키지 설치

pip install fastapi uvicorn ezdxf pyproj

### GIS 웹 서버 실행

python -m http.server 8000

### GeoAgent API 서버 실행

별도의 터미널에서 실행합니다.

python -m uvicorn api:app --reload --port 8001

### 웹사이트 접속

http://localhost:8000

API 문서:

http://127.0.0.1:8001/docs

참고: VWorld API 키는 별도로 설정해야 합니다.
공개 저장소에 실제 인증키를 포함하지 않습니다.

## 7. CAD 변환 사용 방법

테스트 DXF 생성:

python create_test_dxf.py

DXF를 GeoJSON으로 변환:

python dxf_to_geojson.py test_survey.dxf EPSG:4326

변환된 test_survey.geojson 파일을 웹에서 업로드하면
지도에 표시할 수 있습니다.

실제 CAD 파일에서는 올바른 원본 좌표계를
확인한 후 변환해야 합니다.

## 8. 테스트 결과

### 소하천 공간정보

- 전체 객체: 7,593개
- 고유 하천 명칭: 717개
- 관리코드 종류: 11개
- 하천 명칭 누락: 1,692개

### CAD 테스트 데이터

- 전체 객체: 4개
- CAD 레이어: 3개
- Point: 2개
- LineString: 1개
- Polygon: 1개

## 9. 한계 및 향후 개선

- 자연어 명령 이해 범위 확대
- 실제 측량 CAD 좌표계 검증 및 정합성 개선
- 복잡한 CAD 도형 지원
- 지도 배경을 포함한 이미지 내보내기 개선
- PDF 보고서의 지도 이미지 및 페이지 구성 개선
- LLM 기반 Tool Calling 및 Agent 구조 확장

## 10. 프로젝트 성격

본 프로젝트는 학습 및 시연을 위한 프로토타입입니다.

공간정보 품질 검사는 기본 도형 및 속성 검사를
중심으로 수행하며, 실제 측량 정확도나
시설물 안전성을 검증하는 시스템은 아닙니다.
