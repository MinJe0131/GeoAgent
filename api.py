import re
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

app = FastAPI(title="GeoAgent Workflow API")
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:8000", "http://127.0.0.1:8000"],
    allow_methods=["GET", "POST"],
    allow_headers=["Content-Type"],
)

LAYERS = ["소하천", "지적경계", "측량점"]
ALIASES = {"소하천": ["소하천", "하천", "강"],
           "지적경계": ["지적경계", "지적도", "경계"],
           "측량점": ["측량점", "측량 포인트", "측량포인트", "마커"]}
VERBS = re.compile(r"숨겨|숨기|감춰|감추|꺼|끄|제거|안\s*보이|보여|켜|표시|나타내")
HIDE = re.compile(r"숨겨|숨기|감춰|감추|꺼|끄|제거|안\s*보이")
STATS = re.compile(r"몇\s*개|개수|갯수|건수|통계|몇\s*건|총\s*몇|데이터\s*수")
ANALYZE = re.compile(
    r"분석|요약|속성|정보|현황|통계"
)

class AgentRequest(BaseModel):
    message: str

def find_layers(text):
    found = []
    for name in LAYERS:
        if any(alias in text for alias in ALIASES[name]):
            found.append(name)
    return found

@app.get("/")
def home():
    return {"project": "GeoAgent", "mode": "rule-based workflow", "status": "success"}

@app.get("/health")
def health():
    return {"status": "ok"}

@app.post("/agent")
def run_agent(request: AgentRequest):
    text = request.message.strip()
    actions = {}
    start = 0
    matches = list(VERBS.finditer(text))
    for match in matches:
        clause = text[start:match.start()]
        visible = HIDE.search(match.group()) is None
        for layer in find_layers(clause):
            actions[layer] = visible
        if visible and "만" in clause:
            selected = find_layers(clause)
            if selected:
                for layer in LAYERS:
                    if layer not in selected:
                        actions[layer] = False
        start = match.end()

    need_stats = bool(STATS.search(text) and ("하천" in text or "데이터" in text))
    need_analysis = bool(
        ANALYZE.search(text)
        and ("하천" in text or "데이터" in text)
    )

    commands = [{"layer": name, "visible": actions[name]} for name in LAYERS if name in actions]
    if commands:
        description = ", ".join(f"{a['layer']} {'표시' if a['visible'] else '숨김'}" for a in commands)
        reply = f"요청을 처리했어: {description}"
    elif need_stats:
        reply = "소하천 데이터 개수를 확인할게."
    else:
        reply = "지원하는 작업: 레이어 켜기/끄기, 소하천 데이터 개수 확인. 예: 소하천 숨기고 측량점만 보여줘"
    
    # ========================================
    # 소하천 이름 검색 기능 (새로 추가)
    # ========================================

    search_river = None

    search_help = False

    search_match = re.search(
        r"(.+?)\s*(?:찾아줘|검색해줘|찾아봐|검색)",
        text
    )

    if search_match:
        keyword = search_match.group(1).strip()

        keyword = re.sub(
            r"^(?:지도에서|이름이)\s*",
            "",
            keyword
        ).strip()

        # 특정 하천 이름 없이 검색 요청한 경우
        if keyword in ["소하천", "하천", "강", ""]:
            search_river = None
            search_help = True

        else:
            search_river = keyword
            search_help = False


    # ========================================
    # 최종 결과 반환 (기존 return)
    # ========================================

    return {
        "reply": (
            "소하천 데이터를 분석할게."
            if need_analysis and not commands
            else reply
        ),
        "actions": commands,
        "show_river_count": need_stats and not need_analysis,
        "analyze_river": need_analysis,
        "search_river": search_river,
        "search_help": search_help,
        "status": "success"
}

