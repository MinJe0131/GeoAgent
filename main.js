const VWORLD_KEY = "";

// =====================================================
// 1. VWorld 기본 지도
// =====================================================

const vworldLayer = new ol.layer.Tile({
  source: new ol.source.XYZ({
    url:
      "https://api.vworld.kr/req/wmts/1.0.0/" +
      VWORLD_KEY +
      "/Base/{z}/{y}/{x}.png"
  })
});


// =====================================================
// 2. VWorld 지적경계
// =====================================================

const cadastralLayer = new ol.layer.Tile({
  source: new ol.source.TileWMS({
    url: "https://api.vworld.kr/req/wms?",
    params: {
      LAYERS: "lt_c_landinfobasemap",
      STYLES: "lt_c_landinfobasemap",
      CRS: "EPSG:3857",
      FORMAT: "image/png",
      TRANSPARENT: true,
      KEY: VWORLD_KEY,
      DOMAIN: "http://localhost:8000"
    }
  }),

  visible: true
});


// =====================================================
// 3. 테스트 측량점
// =====================================================

// 경도, 위도
const markerPosition = ol.proj.fromLonLat([
  128.6,
  35.87
]);

const marker = new ol.Feature({
  geometry: new ol.geom.Point(markerPosition),

  name: "테스트 측량점",
  type: "측량점"
});

marker.setStyle(
  new ol.style.Style({
    image: new ol.style.Circle({
      radius: 8,

      fill: new ol.style.Fill({
        color: "red"
      }),

      stroke: new ol.style.Stroke({
        color: "white",
        width: 2
      })
    })
  })
);

const markerLayer = new ol.layer.Vector({
  source: new ol.source.Vector({
    features: [marker]
  }),

  visible: true
});


// =====================================================
// 4. 소하천 GeoJSON
// =====================================================

const smallRiverSource = new ol.source.Vector({
  url: "./data/small_river_chungbuk.geojson",

  format: new ol.format.GeoJSON({
    // QGIS에서 EPSG:4326으로 저장했기 때문
    dataProjection: "EPSG:4326",

    // OpenLayers 웹지도 좌표계
    featureProjection: "EPSG:3857"
  })
});


const smallRiverLayer = new ol.layer.Vector({
  source: smallRiverSource,

  style: new ol.style.Style({

    stroke: new ol.style.Stroke({
      color: "blue",
      width: 2
    }),

    fill: new ol.style.Fill({
      color: "rgba(0, 100, 255, 0.20)"
    })

  }),

  visible: true
});


// =====================================================
// 5. 지도 생성
// =====================================================

const map = new ol.Map({

  target: "map",

  layers: [
    vworldLayer,
    cadastralLayer,
    smallRiverLayer,
    markerLayer
  ],

  view: new ol.View({

    center: markerPosition,

    zoom: 14

  })

});


// =====================================================
// 6. 소하천 데이터가 로딩되면 자동으로 이동
// =====================================================

smallRiverSource.on("change", function () {

  if (smallRiverSource.getState() === "ready") {

    const extent = smallRiverSource.getExtent();

    // 데이터가 있는 범위로 화면 이동
    map.getView().fit(extent, {

      padding: [
        50,
        50,
        50,
        50
      ],

      maxZoom: 15,

      duration: 1000

    });

  }

});


// =====================================================
// 7. 팝업
// =====================================================

const popupElement =
  document.getElementById("popup");


const popup = new ol.Overlay({

  element: popupElement,

  positioning: "bottom-center",

  offset: [
    0,
    -10
  ]

});


map.addOverlay(popup);


// =====================================================
// 8. 지도 클릭 이벤트
// =====================================================

map.on("singleclick", function (event) {

  const feature =
    map.forEachFeatureAtPixel(

      event.pixel,

      function (feature) {

        return feature;

      }

    );


  // 아무 객체도 클릭하지 않았을 때
  if (!feature) {

    popupElement.style.display = "none";

    return;

  }


  const geometry =
    feature.getGeometry();


  // ===================================================
  // 측량점 클릭
  // ===================================================

  if (geometry instanceof ol.geom.Point) {

    const coordinate =
      geometry.getCoordinates();


    const lonLat =
      ol.proj.toLonLat(coordinate);


    popupElement.innerHTML = `

      <strong>
        ${feature.get("name") || "이름 없음"}
      </strong>

      <br>

      종류:
      ${feature.get("type") || "정보 없음"}

      <br>

      경도:
      ${lonLat[0].toFixed(6)}

      <br>

      위도:
      ${lonLat[1].toFixed(6)}

    `;


    popup.setPosition(coordinate);

    popupElement.style.display =
      "block";

  }


  // ===================================================
  // 소하천 클릭
  // ===================================================

  else {

    const properties =
      feature.getProperties();


    // F12 콘솔에서 전체 정보 확인 가능
    console.log(
      "소하천 전체 정보:",
      properties
    );


    popupElement.innerHTML = `

      <strong>
        소하천 정보
      </strong>

      <br>

      ALIAS:
      ${properties.ALIAS || "-"}

      <br>

      REMARK:
      ${properties.REMARK || "-"}

      <br>

      관리코드:
      ${properties.COL_ADM_SE || "-"}

      <br>

      SGG_OID:
      ${properties.SGG_OID || "-"}

    `;


    popup.setPosition(
      event.coordinate
    );


    popupElement.style.display =
      "block";

  }

});


// =====================================================
// 9. 레이어 ON / OFF
// =====================================================

const toggleCadastral =
  document.getElementById(
    "toggleCadastral"
  );


const toggleSmallRiver =
  document.getElementById(
    "toggleSmallRiver"
  );


const toggleMarker =
  document.getElementById(
    "toggleMarker"
  );


// 지적경계
toggleCadastral.addEventListener(
  "change",
  function () {

    cadastralLayer.setVisible(
      this.checked
    );

  }
);


// 소하천
toggleSmallRiver.addEventListener(
  "change",
  function () {

    smallRiverLayer.setVisible(
      this.checked
    );

  }
);


// 측량점
toggleMarker.addEventListener(
  "change",
  function () {

    markerLayer.setVisible(
      this.checked
    );

  }
);

/* =========================================
   GeoAgent - 1차 명령어 처리 기능
========================================= */

const agentInput = document.getElementById("agentInput");
const agentSend = document.getElementById("agentSend");
const agentMessages = document.getElementById("agentMessages");

// 대화 메시지 출력
function addAgentMessage(message, sender) {
  const messageDiv = document.createElement("div");

  messageDiv.className = `agent-message ${sender}`;
  messageDiv.textContent = message;

  agentMessages.appendChild(messageDiv);
  agentMessages.scrollTop = agentMessages.scrollHeight;
}

// 지도 레이어 제어
function controlLayer(layerName, visible) {
  const layers = {
    "소하천": {
      layer: smallRiverLayer,
      checkbox: toggleSmallRiver
    },
    "지적경계": {
      layer: cadastralLayer,
      checkbox: toggleCadastral
    },
    "측량점": {
      layer: markerLayer,
      checkbox: toggleMarker
    }
  };

  const target = layers[layerName];

  if (!target) {
    return false;
  }

  target.layer.setVisible(visible);
  target.checkbox.checked = visible;

  return true;
}

// 사용자 명령 처리
function processAgentCommand(command) {
  const text = command.replace(/\s+/g, "");

  const layerNames = ["소하천", "지적경계", "측량점"];

  const hideWords = ["숨겨", "꺼", "안보이게", "제거"];
  const showWords = ["보여", "켜", "표시", "나타내"];

  const shouldHide = hideWords.some(word => text.includes(word));
  const shouldShow = showWords.some(word => text.includes(word));

  const targetLayer = layerNames.find(name => text.includes(name));

  if (!targetLayer) {
    return "어떤 레이어를 조작할지 모르겠어. 소하천, 지적경계, 측량점 중에서 말해줘!";
  }

  if (shouldHide && !shouldShow) {
    controlLayer(targetLayer, false);
    return `${targetLayer} 레이어를 숨겼어!`;
  }

  if (shouldShow && !shouldHide) {
    controlLayer(targetLayer, true);
    return `${targetLayer} 레이어를 표시했어!`;
  }

  return "명령을 이해하지 못했어. 예: 소하천 숨겨줘";
}

// 전송 버튼


async function sendAgentCommand() {
  const command = agentInput.value.trim();

  if (!command) return;

  addAgentMessage(command, "user");
  agentInput.value = "";

  // =========================================
  // 업로드 데이터 레이어 제어
  // =========================================
  if (/업로드|불러온|추가한/.test(command)) {

    // 업로드 데이터 삭제
    if (/삭제|지워|제거|초기화/.test(command)) {
      uploadedGeoJSONSource.clear();
      uploadedSearchSource.clear();

      addAgentMessage(
        "업로드한 공간정보 데이터를 삭제했어.",
        "bot"
      );
      return;
    }

    // 업로드 레이어 숨기기
    if (/숨겨|꺼|안\s*보이게/.test(command)) {
      uploadedGeoJSONLayer.setVisible(false);
      uploadedSearchLayer.setVisible(false);

      addAgentMessage(
        "업로드한 데이터 레이어를 숨겼어.",
        "bot"
      );
      return;
    }

    // 업로드 레이어 표시
    if (/보여|켜|표시|나타내/.test(command)) {
      uploadedGeoJSONLayer.setVisible(true);
      uploadedSearchLayer.setVisible(true);

      addAgentMessage(
        "업로드한 데이터 레이어를 표시했어.",
        "bot"
      );
      return;
    }
  }


  // =========================================
  // CAD 레이어 개별 표시 제어
  // =========================================
  if (/CAD|캐드|도면/i.test(command)) {
    const layerNames = {
      "측량점": "SURVEY_POINT",
      "측량선": "SURVEY_LINE",
      "경계선": "BOUNDARY"
    };

    const hide = /숨겨|꺼|안\s*보이게/.test(command);
    const show = /보여|켜|표시/.test(command);

    if (hide !== show) {
      const visible = show;

      if (/전체|모두|전부/.test(command)) {
        const messages = Object.values(layerNames)
          .map(name => controlCADLayer(name, visible));

        addAgentMessage(messages.join("\n"), "bot");
        return;
      }

      const target = Object.entries(layerNames)
        .find(([label]) => command.includes(label));

      if (target) {
        addAgentMessage(
          controlCADLayer(target[1], visible),
          "bot"
        );
        return;
      }
    }
  }

  // CAD 레이어 분석
  if (
    /CAD|캐드|도면/i.test(command) &&
    /분석|레이어|정보|현황|통계/.test(command)
  ) {
    addAgentMessage(analyzeCADLayers(), "bot");
    return;
  }


  // =========================================
  // 업로드 데이터 품질 검증
  // =========================================
  if (
    /업로드|불러온|추가한/.test(command) &&
    /검증|점검|오류|품질/.test(command)
  ) {
    const validation = validateUploadedData();
    addAgentMessage(validation, "bot");
    return;
  }
  
  // 모든 업로드 파일 통합 분석
  if (
    /업로드|불러온|추가한/.test(command) &&
    /분석|요약|정보|통계|현황/.test(command)
  ) {
    const analysis = analyzeAllUploadedData();
    addAgentMessage(analysis, "bot");
    return;
  }

  
  // =========================================
  // 전체 업로드 파일에서 이름 검색
  // =========================================
  const uploadSearchMatch = command.match(
    /(.+?)\s*(찾아줘|검색해줘|찾아봐|검색)$/
  );

  if (uploadSearchMatch) {
    const keyword = uploadSearchMatch[1].trim();

    // 업로드된 모든 파일을 검색
    const searchResult = searchAllUploadedFeatures(keyword);

    if (searchResult) {
      addAgentMessage(searchResult, "bot");
      return;
    }
  }

  // =========================================
  // 기존 Python Workflow 서버 연결
  // =========================================
  try {
    // Python Workflow 서버에 명령 전달
    const result = await testPythonConnection(command);

    // Python이 분석한 지도 제어 명령 실행
    for (const action of result.actions || []) {
      controlLayer(action.layer, action.visible);
    }

    let reply = result.reply;

    // 소하천 GeoJSON 데이터 개수 조회
    if (result.show_river_count) {
      const sourceState = smallRiverSource.getState();

      if (sourceState === "ready") {
        const count = smallRiverSource.getFeatures().length;

        reply += `\n현재 로드된 소하천 객체는 ${count.toLocaleString()}개야.`;
      } else {
        reply += "\n소하천 데이터를 불러오는 중이야. 잠시 후 다시 요청해 줘.";
      }
    }

    // Python Workflow의 분석 명령 처리
    if (result.analyze_river) {
      reply = analyzeRiverData();
    }
    
    // Python Workflow에서 전달한 하천 검색 명령 처리
    if (result.search_river) {
      reply = searchRiverByName(result.search_river);
    }

    if (result.search_help) {
      reply = "검색할 하천 이름을 알려줘! 예: 태성천 찾아줘";
    }

    addAgentMessage(reply, "bot");

  } catch (error) {
    console.error("GeoAgent 오류:", error);

    addAgentMessage(
      "서버 연결 오류가 발생했어. 8001번 Python 서버를 확인해 줘.",
      "bot"
    );
  }
}



// 버튼 클릭
agentSend.addEventListener("click", sendAgentCommand);

// Enter 키 입력
agentInput.addEventListener("keydown", function(event) {
  if (event.key === "Enter") {
    sendAgentCommand();
  }
});

async function testPythonConnection(message) {
  const response = await fetch("http://127.0.0.1:8001/agent", {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify({ message })
  });

  if (!response.ok) {
    throw new Error(`서버 오류: ${response.status}`);
  }

  return await response.json();
}

/* =========================================
   GeoAgent - 소하천 공간정보 분석
========================================= */

// GeoJSON 속성 통계 분석
function analyzeRiverData() {
  if (smallRiverSource.getState() !== "ready") {
    return "소하천 데이터를 아직 불러오지 못했어.";
  }

  const features = smallRiverSource.getFeatures();

  if (features.length === 0) {
    return "분석할 소하천 데이터가 없어.";
  }

  const names = new Set();
  const codes = new Set();

  let missingNames = 0;
  let missingCodes = 0;

  for (const feature of features) {
    const name = feature.get("ALIAS");
    const code = feature.get("COL_ADM_SE");

    if (name != null && String(name).trim()) {
      names.add(String(name).trim());
    } else {
      missingNames++;
    }

    if (code != null && String(code).trim()) {
      codes.add(String(code).trim());
    } else {
      missingCodes++;
    }
  }

  const sampleNames = [...names].slice(0, 5);

  return [
    "📊 소하천 공간정보 분석 결과",
    "",
    `전체 객체 수: ${features.length.toLocaleString()}개`,
    `고유 하천 명칭 수: ${names.size.toLocaleString()}개`,
    `관리코드 종류: ${codes.size.toLocaleString()}개`,
    `하천 명칭 누락: ${missingNames}개`,
    `관리코드 누락: ${missingCodes}개`,
    "",
    "하천 명칭 예시:",
    ...sampleNames.map(name => `• ${name}`),
    "",
    "※ 등록된 GeoJSON 속성을 기준으로 집계한 결과야."
  ].join("\n");
}

// 분석 결과 출력
function showRiverAnalysis() {
  const result = analyzeRiverData();
  addAgentMessage(result, "bot");
}

/* =========================================
   GeoAgent - 하천 검색 및 지도 이동
========================================= */

// 검색 결과를 강조하는 레이어
const searchHighlightSource = new ol.source.Vector();

const searchHighlightLayer = new ol.layer.Vector({
  source: searchHighlightSource,
  style: new ol.style.Style({
    stroke: new ol.style.Stroke({
      color: "#ff3b30",
      width: 5
    }),
    fill: new ol.style.Fill({
      color: "rgba(255, 59, 48, 0.15)"
    })
  })
});

map.addLayer(searchHighlightLayer);

// 하천 이름으로 검색
function searchRiverByName(keyword) {
  if (smallRiverSource.getState() !== "ready") {
    return "소하천 데이터가 아직 준비되지 않았어.";
  }

  const searchText = keyword.trim().toLowerCase();

  const matches = smallRiverSource.getFeatures().filter(feature => {
    const name = String(feature.get("ALIAS") || "").toLowerCase();
    return name.includes(searchText);
  });
  // 검색 결과 저장
  lastRiverSearchResults = matches;

  // 이전 검색 강조 제거
  searchHighlightSource.clear();

  if (matches.length === 0) {
    return `"${keyword}"에 해당하는 하천을 찾지 못했어.`;
  }

  // 원본 데이터를 변경하지 않고 복제해서 강조 표시
  const highlightedFeatures = matches.map(feature => feature.clone());
  searchHighlightSource.addFeatures(highlightedFeatures);

  // 검색 결과 전체 범위 계산
  const extent = searchHighlightSource.getExtent();

  map.getView().fit(extent, {
    padding: [80, 80, 80, 80],
    maxZoom: 16,
    duration: 1000
  });

  // 검색된 객체의 실제 속성 조회
  const properties = matches[0].getProperties();

  const name = properties.ALIAS || "정보 없음";
  const code = properties.COL_ADM_SE || "정보 없음";
  const remark = properties.REMARK || "정보 없음";
  const objectId = properties.SGG_OID || "정보 없음";

  return [
    `🔎 "${keyword}" 검색 완료!`,
    "",
    `검색된 객체: ${matches.length}개`,
    `하천 명칭: ${name}`,
    `관리코드: ${code}`,
    `비고: ${remark}`,
    `객체 ID: ${objectId}`,
    "",
    "지도에서 검색된 하천을 빨간색으로 강조했어.",
    "※ 상세 속성은 첫 번째 검색 객체 기준이야."
  ].join("\n");
}

/* =========================================
   GeoAgent - 검색 결과 CSV 다운로드
========================================= */

// 마지막으로 검색한 하천 객체 저장
let lastRiverSearchResults = [];

// 검색 결과를 CSV 파일로 다운로드
function downloadRiverCSV() {
  if (lastRiverSearchResults.length === 0) {
    addAgentMessage(
      "다운로드할 검색 결과가 없어. 먼저 하천을 검색해 줘.",
      "bot"
    );
    return;
  }

  const columns = [
    "ALIAS",
    "COL_ADM_SE",
    "REMARK",
    "SGG_OID"
  ];

  const rows = [
    columns,
    ...lastRiverSearchResults.map(feature =>
      columns.map(column => feature.get(column) ?? "")
    )
  ];

  const csv = rows.map(row =>
    row.map(value =>
      `"${String(value).replace(/"/g, '""')}"`
    ).join(",")
  ).join("\r\n");

  // UTF-8 BOM: Excel 한글 깨짐 방지
  const blob = new Blob(["\uFEFF", csv], {
    type: "text/csv;charset=utf-8;"
  });

  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");

  link.href = url;
  link.download = "GeoAgent_하천검색결과.csv";

  document.body.appendChild(link);
  link.click();
  link.remove();

  URL.revokeObjectURL(url);

  addAgentMessage(
    `${lastRiverSearchResults.length}개 객체의 CSV 파일을 다운로드했어.`,
    "bot"
  );
}

document
  .getElementById("downloadRiverCSV")
  .addEventListener("click", downloadRiverCSV);

/* =========================================
   GeoAgent - GeoJSON 파일 업로드
========================================= */

// 업로드된 공간정보를 표시할 레이어
const uploadedGeoJSONSource = new ol.source.Vector();

const uploadedGeoJSONLayer = new ol.layer.Vector({
  source: uploadedGeoJSONSource,
  style: new ol.style.Style({
    stroke: new ol.style.Stroke({
      color: "#a855f7",
      width: 3
    }),
    fill: new ol.style.Fill({
      color: "rgba(168, 85, 247, 0.25)"
    }),
    image: new ol.style.Circle({
      radius: 6,
      fill: new ol.style.Fill({
        color: "#a855f7"
      }),
      stroke: new ol.style.Stroke({
        color: "#ffffff",
        width: 2
      })
    })
  })
});

map.addLayer(uploadedGeoJSONLayer);

/* =========================================
   GeoAgent - 다중 GeoJSON 레이어 관리
========================================= */

let currentUploadedFileName = null;
const uploadedLayerRegistry = [];

// 업로드된 레이어 목록 화면 업데이트
function renderUploadedLayerList() {
  const container = document.getElementById("uploadedLayerList");
  container.replaceChildren();

  const entries = [...uploadedLayerRegistry];

  // 현재 업로드된 파일
  if (currentUploadedFileName) {
    entries.push({
      fileName: currentUploadedFileName,
      layer: uploadedGeoJSONLayer,
      count: uploadedGeoJSONSource.getFeatures().length
    });
  }

  if (entries.length === 0) {
    container.textContent = "아직 업로드된 파일이 없습니다.";
    return;
  }

  entries.forEach(entry => {
    const row = document.createElement("div");
    row.className = "uploaded-layer-item";

    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.checked = entry.layer.getVisible();

    checkbox.addEventListener("change", () => {
      entry.layer.setVisible(checkbox.checked);
    });

    const label = document.createElement("span");
    label.textContent =
      `${entry.fileName} (${entry.count}개)`;

    row.appendChild(checkbox);
    row.appendChild(label);
    container.appendChild(row);
  });
}

// 파일 업로드 처리
async function uploadGeoJSONFile() {
  const fileInput = document.getElementById("geojsonFile");
  const file = fileInput.files[0];

  if (!file) {
    addAgentMessage("먼저 GeoJSON 파일을 선택해 줘.", "bot");
    return;
  }

  // 큰 파일로 인한 브라우저 멈춤 방지
  if (file.size > 20 * 1024 * 1024) {
    addAgentMessage(
      "이번 버전에서는 20MB 이하 파일만 업로드할 수 있어.",
      "bot"
    );
    return;
  }

  try {
    const fileContent = await file.text();
    const geojsonData = JSON.parse(fileContent);

    // 표준 GeoJSON 구조 확인
    if (
      !geojsonData ||
      !["FeatureCollection", "Feature", "GeometryCollection",
        "Point", "MultiPoint", "LineString",
        "MultiLineString", "Polygon", "MultiPolygon"]
        .includes(geojsonData.type)
    ) {
      throw new Error("지원하지 않는 GeoJSON 형식이야.");
    }

    // EPSG:4326 좌표를 지도 좌표계로 변환
    const features = new ol.format.GeoJSON().readFeatures(
      geojsonData,
      {
        dataProjection: "EPSG:4326",
        featureProjection: "EPSG:3857"
      }
    );

    if (features.length === 0) {
      throw new Error("표시할 공간정보 객체가 없어.");
    }

    // 좌표 유효성 확인
    const validFeatures = features.filter(feature => {
      const geometry = feature.getGeometry();
      if (!geometry) return false;

      const extent = geometry.getExtent();

      return extent.every(Number.isFinite) &&
        !ol.extent.isEmpty(extent);
    });

    if (validFeatures.length === 0) {
      throw new Error("유효한 좌표를 찾지 못했어.");
    }

    
    // =========================================
    // 기존 파일을 별도 레이어로 보관
    // =========================================

    if (uploadedGeoJSONSource.getFeatures().length > 0) {
      const previousFeatures = uploadedGeoJSONSource
        .getFeatures()
        .map(feature => feature.clone());

      const previousLayer = new ol.layer.Vector({
        source: new ol.source.Vector({
          features: previousFeatures
        }),
        style: uploadedGeoJSONLayer.getStyle(),
        visible: uploadedGeoJSONLayer.getVisible()
      });

      map.addLayer(previousLayer);

      uploadedLayerRegistry.push({
        fileName: currentUploadedFileName || "이전 파일",
        layer: previousLayer,
        count: previousFeatures.length
      });
    }

    // 새로 업로드한 파일을 현재 레이어로 등록
    uploadedGeoJSONSource.clear();
    uploadedGeoJSONSource.addFeatures(validFeatures);

    currentUploadedFileName = file.name;

    uploadedGeoJSONLayer.setVisible(true);
    uploadedSearchSource.clear();

    // 업로드 레이어 목록 갱신
    renderUploadedLayerList();

    // 새 공간정보 위치로 이동
    map.getView().fit(
      uploadedGeoJSONSource.getExtent(),
      {
        padding: [70, 70, 70, 70],
        maxZoom: 16,
        duration: 1000
      }
    );

    // 도형 종류 집계
    const geometryCounts = {};

    for (const feature of validFeatures) {
      const type = feature.getGeometry().getType();

      geometryCounts[type] =
        (geometryCounts[type] || 0) + 1;
    }

    const summary = Object.entries(geometryCounts)
      .map(([type, count]) => `${type}: ${count}개`)
      .join("\n");

    addAgentMessage(
      [
        "GeoJSON 업로드 완료!",
        "",
        `파일명: ${file.name}`,
        `전체 객체 수: ${validFeatures.length}개`,
        "",
        "도형 종류:",
        summary,
        "",
        "지도에 보라색으로 표시했어."
      ].join("\n"),
      "bot"
    );

  } catch (error) {
    console.error("GeoJSON 업로드 오류:", error);

    addAgentMessage(
      `파일을 불러오지 못했어: ${error.message}`,
      "bot"
    );
  }
}

// 업로드 버튼 연결
document
  .getElementById("uploadGeoJSON")
  .addEventListener("click", uploadGeoJSONFile);

/* =========================================
   GeoAgent - 업로드 데이터 분석
========================================= */

function analyzeUploadedData() {
  const features = uploadedGeoJSONSource.getFeatures();

  if (features.length === 0) {
    return "업로드된 데이터가 없어. 먼저 GeoJSON 파일을 선택해 줘.";
  }

  const geometryCounts = {};
  const propertyNames = new Set();

  for (const feature of features) {
    const geometry = feature.getGeometry();

    if (geometry) {
      const type = geometry.getType();
      geometryCounts[type] = (geometryCounts[type] || 0) + 1;
    }

    const properties = feature.getProperties();

    for (const key of Object.keys(properties)) {
      if (key !== "geometry") {
        propertyNames.add(key);
      }
    }
  }

  const geometrySummary = Object.entries(geometryCounts)
    .map(([type, count]) => `${type}: ${count}개`)
    .join("\n");

  const propertySummary = [...propertyNames]
    .map(name => `• ${name}`)
    .join("\n");

  return [
    "📊 업로드 공간정보 분석 결과",
    "",
    `전체 객체 수: ${features.length}개`,
    "",
    "도형 종류:",
    geometrySummary,
    "",
    "데이터 속성:",
    propertySummary || "속성 없음"
  ].join("\n");
}

/* =========================================
   GeoAgent - 업로드 데이터 검색
========================================= */

// 업로드 데이터 검색 결과 강조
const uploadedSearchSource = new ol.source.Vector();

const uploadedSearchLayer = new ol.layer.Vector({
  source: uploadedSearchSource,
  style: new ol.style.Style({
    stroke: new ol.style.Stroke({
      color: "#facc15",
      width: 6
    }),
    fill: new ol.style.Fill({
      color: "rgba(250, 204, 21, 0.3)"
    }),
    image: new ol.style.Circle({
      radius: 10,
      fill: new ol.style.Fill({
        color: "#facc15"
      }),
      stroke: new ol.style.Stroke({
        color: "#000000",
        width: 2
      })
    })
  })
});

map.addLayer(uploadedSearchLayer);

// 업로드 데이터 이름으로 검색
function searchUploadedFeature(keyword) {
  const features = uploadedGeoJSONSource.getFeatures();

  if (features.length === 0) {
    return "업로드된 데이터가 없어. 먼저 GeoJSON 파일을 업로드해 줘.";
  }

  const searchText = keyword.trim().toLowerCase();

  if (!searchText) {
    return "검색할 객체 이름을 입력해 줘.";
  }

  const matches = features.filter(feature => {
    const name = String(
      feature.get("name") ||
      feature.get("NAME") ||
      feature.get("ALIAS") ||
      ""
    ).toLowerCase();

    return name.includes(searchText);
  });

  uploadedSearchSource.clear();

  if (matches.length === 0) {
    return `"${keyword}"에 해당하는 업로드 객체를 찾지 못했어.`;
  }

  // 검색한 객체 복제 후 강조
  uploadedSearchSource.addFeatures(
    matches.map(feature => feature.clone())
  );

  // 검색 결과 위치로 지도 이동
  map.getView().fit(
    uploadedSearchSource.getExtent(),
    {
      padding: [80, 80, 80, 80],
      maxZoom: 17,
      duration: 1000
    }
  );

  // 첫 번째 검색 객체 상세 속성
  const properties = matches[0].getProperties();

  const details = Object.entries(properties)
    .filter(([key]) => key !== "geometry")
    .map(([key, value]) => `${key}: ${value}`)
    .join("\n");

  return [
    `🔎 "${keyword}" 업로드 데이터 검색 완료`,
    "",
    `검색된 객체: ${matches.length}개`,
    "",
    "첫 번째 객체 상세정보:",
    details || "속성 없음",
    "",
    "지도에서 노란색으로 강조했어."
  ].join("\n");
}

/* =========================================
   GeoAgent - 다중 파일 통합 검색 및 분석
========================================= */

// 모든 업로드 파일의 객체 가져오기
function getAllUploadedFeatures() {
  const entries = uploadedLayerRegistry.map(entry => ({
    fileName: entry.fileName,
    layer: entry.layer,
    features: entry.layer.getSource().getFeatures()
  }));

  if (currentUploadedFileName) {
    entries.push({
      fileName: currentUploadedFileName,
      layer: uploadedGeoJSONLayer,
      features: uploadedGeoJSONSource.getFeatures()
    });
  }

  return entries;
}

// 여러 GeoJSON 파일 통합 분석
function analyzeAllUploadedData() {
  const entries = getAllUploadedFeatures();

  if (entries.length === 0) {
    return "업로드된 파일이 없어.";
  }

  let total = 0;
  const geometryCounts = {};
  const lines = [];

  for (const entry of entries) {
    const features = entry.features;
    total += features.length;

    lines.push(
      `${entry.fileName}: ${features.length}개 객체`
    );

    for (const feature of features) {
      const geometry = feature.getGeometry();
      if (!geometry) continue;

      const type = geometry.getType();
      geometryCounts[type] =
        (geometryCounts[type] || 0) + 1;
    }
  }

  const geometrySummary = Object.entries(geometryCounts)
    .map(([type, count]) => `${type}: ${count}개`);

  return [
    "📊 전체 업로드 데이터 분석",
    "",
    `파일 수: ${entries.length}개`,
    `전체 객체 수: ${total}개`,
    "",
    "파일별 현황:",
    ...lines,
    "",
    "도형 종류:",
    ...geometrySummary
  ].join("\n");
}

// 모든 업로드 파일에서 이름 검색
function searchAllUploadedFeatures(keyword) {
  const entries = getAllUploadedFeatures();
  const searchText = keyword.trim().toLowerCase();

  const matches = [];

  for (const entry of entries) {
    for (const feature of entry.features) {
      const name = String(
        feature.get("name") ||
        feature.get("NAME") ||
        feature.get("ALIAS") ||
        ""
      ).toLowerCase();

      if (name.includes(searchText)) {
        matches.push({
          feature: feature,
          fileName: entry.fileName
        });
      }
    }
  }

  if (matches.length === 0) {
    return null;
  }

  uploadedSearchSource.clear();

  uploadedSearchSource.addFeatures(
    matches.map(item => item.feature.clone())
  );

  uploadedSearchLayer.setVisible(true);

  map.getView().fit(
    uploadedSearchSource.getExtent(),
    {
      padding: [80, 80, 80, 80],
      maxZoom: 17,
      duration: 1000
    }
  );

  const first = matches[0];
  const properties = first.feature.getProperties();

  const details = Object.entries(properties)
    .filter(([key]) => key !== "geometry")
    .map(([key, value]) => `${key}: ${value}`);

  const matchedFiles = [...new Set(
    matches.map(item => item.fileName)
  )];

  return [
    `🔎 "${keyword}" 통합 검색 완료`,
    "",
    `검색된 객체: ${matches.length}개`,
    `포함된 파일: ${matchedFiles.join(", ")}`,
    "",
    "첫 번째 객체 상세정보:",
    ...details,
    "",
    "지도에서 노란색으로 강조했어."
  ].join("\n");
}


/* =========================================
   GeoAgent - 공간정보 품질 검증
========================================= */

function validateUploadedData() {
  const entries = getAllUploadedFeatures();

  if (entries.length === 0) {
    return "검증할 업로드 파일이 없어.";
  }

  const results = [
    "📋 공간정보 품질 검증 결과",
    ""
  ];

  let totalFeatures = 0;
  let invalidGeometry = 0;
  let missingNames = 0;

  for (const entry of entries) {
    let fileInvalid = 0;
    let fileMissing = 0;

    for (const feature of entry.features) {
      totalFeatures++;

      // 도형 존재 여부 및 좌표값 검사
      const geometry = feature.getGeometry();

      if (
        !geometry ||
        geometry.getExtent().some(
          value => !Number.isFinite(value)
        ) ||
        ol.extent.isEmpty(geometry.getExtent())
      ) {
        invalidGeometry++;
        fileInvalid++;
      }

      // 이름 관련 속성 검사
      const name =
        feature.get("name") ??
        feature.get("NAME") ??
        feature.get("ALIAS");

      if (
        name == null ||
        String(name).trim() === ""
      ) {
        missingNames++;
        fileMissing++;
      }
    }

    results.push(
      `파일: ${entry.fileName}`,
      `객체 수: ${entry.features.length}개`,
      `좌표/도형 기본 검사 이상: ${fileInvalid}개`,
      `명칭 누락: ${fileMissing}개`,
      ""
    );
  }

  results.push(
    "====================",
    `전체 객체: ${totalFeatures}개`,
    `도형 기본 검사 이상: ${invalidGeometry}개`,
    `명칭 누락: ${missingNames}개`,
    "",
    "※ 명칭 누락은 참고 항목이며 반드시 오류는 아니야.",
    "※ 좌표계 정확성과 실제 현장 위치는 별도 확인이 필요해."
  );

  return results.join("\n");
}


/* =========================================
   GeoAgent - 공간정보 조사보고서 생성
========================================= */

// 보고서 HTML 특수문자 처리
function reportEscape(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

// 보고서 생성
function generateGeoReport() {
  const entries = getAllUploadedFeatures()
    .filter(entry => entry.features.length > 0);

  if (entries.length === 0) {
    addAgentMessage(
      "보고서를 생성하려면 GeoJSON 파일을 먼저 업로드해 줘.",
      "bot"
    );
    return;
  }

  // 보고서 기본 정보
  const reportName = window.prompt(
    "조사명 입력",
    "공간정보 현황 조사"
  );
  if (reportName === null) return;

  const location = window.prompt(
    "조사 구역 입력",
    "미입력"
  );
  if (location === null) return;

  const notes = window.prompt(
    "현장 특이사항 입력 (없으면 비워두기)",
    ""
  );
  if (notes === null) return;

  const date = new Date().toLocaleDateString("ko-KR");

  let total = 0;
  let invalid = 0;
  let missingNames = 0;

  const geometryCounts = {};
  const fileRows = [];

  // CAD 레이어별 통계
  const cadLayerCounts = {};
  let cadTotal = 0;

  for (const entry of entries) {
    const fileTypes = {};
    let fileInvalid = 0;
    let fileMissing = 0;

    for (const feature of entry.features) {
      total++;

      // CAD 레이어 정보가 있는 객체만 집계
      const cadLayer = feature.get("cad_layer");

      if (cadLayer) {
        cadLayerCounts[cadLayer] =
          (cadLayerCounts[cadLayer] || 0) + 1;

        cadTotal++;
      }

      const geometry = feature.getGeometry();

      if (!geometry) {
        invalid++;
        fileInvalid++;
      } else {
        const type = geometry.getType();

        geometryCounts[type] =
          (geometryCounts[type] || 0) + 1;

        fileTypes[type] =
          (fileTypes[type] || 0) + 1;

        const extent = geometry.getExtent();

        if (
          extent.some(v => !Number.isFinite(v)) ||
          ol.extent.isEmpty(extent)
        ) {
          invalid++;
          fileInvalid++;
        }
      }

      const name =
        feature.get("name") ??
        feature.get("NAME") ??
        feature.get("ALIAS");

      if (name == null || !String(name).trim()) {
        missingNames++;
        fileMissing++;
      }
    }

    const typeText = Object.entries(fileTypes)
      .map(([type, count]) => `${type}: ${count}`)
      .join(", ");

    fileRows.push(`
      <tr>
        <td>${reportEscape(entry.fileName)}</td>
        <td>${entry.features.length}</td>
        <td>${reportEscape(typeText || "-")}</td>
        <td>${fileInvalid}</td>
        <td>${fileMissing}</td>
      </tr>
    `);
  }

  const typeRows = Object.entries(geometryCounts)
    .map(([type, count]) => `
      <tr>
        <td>${reportEscape(type)}</td>
        <td>${count}</td>
      </tr>
    `).join("");


  // CAD 레이어 보고서 표
  const cadRows = Object.entries(cadLayerCounts)
    .map(([layerName, count]) => `
      <tr>
        <td>${reportEscape(layerName)}</td>
        <td>${count}개</td>
      </tr>
    `).join("");

  const cadSection = cadTotal > 0 ? `
    <h2>04. CAD 도면 분석</h2>
    <p>
      전체 CAD 객체: <strong>${cadTotal}개</strong><br>
      CAD 레이어: <strong>${Object.keys(cadLayerCounts).length}개</strong>
    </p>
    <table>
      <thead>
        <tr>
          <th>CAD 레이어</th>
          <th>객체 수</th>
        </tr>
      </thead>
      <tbody>${cadRows}</tbody>
    </table>
  ` : "";

  // 보고서에 표시할 검토 의견
  const review = invalid === 0
    ? "기본 좌표·도형 범위 검사에서 이상이 발견되지 않았습니다."
    : `기본 좌표·도형 범위 검사에서 ${invalid}개의 이상 항목이 발견되었습니다.`;

  // PDF 인쇄용 새 창
  const reportWindow = window.open("", "_blank");

  if (!reportWindow) {
    addAgentMessage(
      "보고서 창이 차단됐어. 브라우저 팝업 차단을 확인해 줘.",
      "bot"
    );
    return;
  }

  const html = `
<!DOCTYPE html>
<html lang="ko">
<head>
  <meta charset="UTF-8">
  <title>GeoAgent 공간정보 조사보고서</title>
  <style>
    @page {
      size: A4;
      margin: 18mm;
    }

    body {
      font-family: "Malgun Gothic", Arial, sans-serif;
      color: #222;
      line-height: 1.65;
      font-size: 12px;
    }

    h1 {
      font-size: 24px;
      text-align: center;
      margin: 20px 0 6px;
    }

    .subtitle {
      text-align: center;
      color: #666;
      margin-bottom: 32px;
    }

    h2 {
      font-size: 15px;
      color: #213b5b;
      border-bottom: 2px solid #213b5b;
      padding-bottom: 7px;
      margin-top: 25px;
      break-after: avoid;
    }

    thead {
      display: table-header-group;
    }

    table {
      width: 100%;
      border-collapse: collapse;
      margin: 12px 0 18px;
      table-layout: auto;
      font-size: 11px;
    }

    th, td {
      border: 1px solid #d2d9e2;
      padding: 9px 10px;
      text-align: left;
      overflow-wrap: anywhere;
      word-break: normal;
      vertical-align: middle;
    }

    th {
      background: #eaf0f7;
      font-weight: 700;
      white-space: nowrap;
    }
    
    .notice {
      background: #f5f6f8;
      padding: 14px;
      margin-top: 20px;
    }

    .actions {
      margin-bottom: 20px;
      text-align: right;
    }

    .actions button {
      padding: 10px 18px;
      cursor: pointer;
    }

    tr {
      break-inside: avoid;
    }

    @media print {
      .actions {
        display: none;
      }

      body {
        print-color-adjust: exact;
        -webkit-print-color-adjust: exact;
      }
    }
      
  </style>
</head>
<body>
  <div class="actions">
    <button onclick="window.print()">인쇄 / PDF 저장</button>
  </div>

  <h1>현장 공간정보 조사보고서</h1>
  <div class="subtitle">
    GeoAgent · GIS Data Analysis Report
  </div>

  <h2>01. 조사 개요</h2>
  <table>
    <tr><th>조사명</th><td>${reportEscape(reportName)}</td></tr>
    <tr><th>조사 구역</th><td>${reportEscape(location)}</td></tr>
    <tr><th>작성일</th><td>${reportEscape(date)}</td></tr>
    <tr><th>분석 대상</th><td>업로드 GeoJSON ${entries.length}개 파일</td></tr>
    <tr><th>입력 좌표계</th><td>EPSG:4326으로 해석 (미검증)</td></tr>
  </table>

  <h2>02. 공간정보 분석 결과</h2>
  <p>전체 등록 객체: <strong>${total}개</strong></p>
  <table>
    <tr><th>도형 종류</th><th>객체 수</th></tr>
    ${typeRows}
  </table>

  <h2>03. 파일별 조사 현황</h2>
  <table>
    <tr>
      <th>파일명</th>
      <th>객체</th>
      <th>도형 유형</th>
      <th>기본 검사 이상</th>
      <th>명칭 누락</th>
    </tr>
    ${fileRows.join("")}
  </table>

  ${cadSection}
  <h2>05. 데이터 품질 검토</h2>
  <table>
    <tr><th>검사 항목</th><th>결과</th></tr>
    <tr><td>기본 좌표·도형 범위 이상</td><td>${invalid}개</td></tr>
    <tr><td>명칭 속성 누락</td><td>${missingNames}개</td></tr>
  </table>

  <h2>06. 종합 검토 의견</h2>
  <p>${reportEscape(review)}</p>
  <p>
    명칭이 없는 객체는 원본 자료의 속성 체계에 따라
    정상 데이터일 수도 있으므로 별도 확인이 필요합니다.
  </p>

  <h2>07. 현장 특이사항</h2>
  <p>${reportEscape(notes.trim() || "별도 입력 사항 없음")}</p>

  <div class="notice">
    본 보고서는 업로드된 공간정보 파일을 바탕으로
    자동 생성한 자료 검토용 초안입니다.
    실제 현장조사, 측량 정확도 검증, 좌표계 적합성 판정 및
    시설물 안전성 검사를 수행한 결과가 아닙니다.
  </div>

</body>
</html>
  `;

  reportWindow.document.open();
  reportWindow.document.write(html);
  reportWindow.document.close();

  addAgentMessage(
    `조사보고서 생성 완료!\n파일 ${entries.length}개, 객체 ${total}개를 분석했어.\n새 창에서 '인쇄 / PDF 저장'을 눌러줘.`,
    "bot"
  );
}

// 보고서 버튼 연결
document
  .getElementById("generateReport")
  .addEventListener("click", generateGeoReport);


/* =========================================
   GeoAgent - CAD 레이어 분석
========================================= */

function analyzeCADLayers() {
  const entries = getAllUploadedFeatures();
  const cadLayers = {};

  let total = 0;

  for (const entry of entries) {
    for (const feature of entry.features) {
      const layerName = feature.get("cad_layer");

      if (!layerName) continue;

      cadLayers[layerName] =
        (cadLayers[layerName] || 0) + 1;

      total++;
    }
  }

  if (total === 0) {
    return "CAD 데이터가 없어. 변환된 DXF GeoJSON을 먼저 업로드해 줘.";
  }

  const layerSummary = Object.entries(cadLayers)
    .map(([name, count]) => `${name}: ${count}개`)
    .join("\n");

  return [
    "📐 CAD 레이어 분석 결과",
    "",
    `전체 CAD 객체: ${total}개`,
    `CAD 레이어 수: ${Object.keys(cadLayers).length}개`,
    "",
    layerSummary
  ].join("\n");
}


/* =========================================
   GeoAgent - CAD 레이어 개별 제어
========================================= */

// 숨긴 CAD 레이어 목록
const hiddenCADLayers = new Set();

// 기존 업로드 스타일 보관
const originalCADStyle = uploadedGeoJSONLayer.getStyle();

// CAD 레이어별 표시 여부 판단
function cadFeatureStyle(feature) {
  const cadLayer = feature.get("cad_layer");

  if (cadLayer && hiddenCADLayers.has(cadLayer)) {
    return null;
  }

  if (typeof originalCADStyle === "function") {
    return originalCADStyle(feature);
  }

  return originalCADStyle;
}

// 현재 업로드 레이어에 CAD 스타일 적용
uploadedGeoJSONLayer.setStyle(cadFeatureStyle);

// 이전에 업로드한 레이어에도 적용
function refreshCADLayerStyles() {
  const entries = getAllUploadedFeatures();

  for (const entry of entries) {
    entry.layer.setStyle(cadFeatureStyle);
  }
}

// CAD 레이어 표시 제어
function controlCADLayer(layerName, visible) {
  if (visible) {
    hiddenCADLayers.delete(layerName);
  } else {
    hiddenCADLayers.add(layerName);
  }

  refreshCADLayerStyles();

  return `CAD ${layerName} 레이어를 ${visible ? "표시" : "숨김"} 처리했어.`;
}

/* =========================================
   GIS 공간정보 레이어만 PNG로 저장
   VWorld 등 외부 래스터 지도는 캡처에서 제외
========================================= */

function captureGISMap() {
  return new Promise((resolve, reject) => {
    const hiddenLayers = [];

    // 그룹 레이어까지 확인
    function hideRasterLayers(layers) {
      layers.forEach((layer) => {
        if (layer.getLayers) {
          hideRasterLayers(layer.getLayers().getArray());
          return;
        }

        // 외부 지도 타일/WMS 이미지 레이어만 임시로 숨김
        if (
          layer instanceof ol.layer.Tile ||
          layer instanceof ol.layer.Image
        ) {
          hiddenLayers.push({
            layer,
            visible: layer.getVisible()
          });

          layer.setVisible(false);
        }
      });
    }

    function restoreLayers() {
      hiddenLayers.forEach(({ layer, visible }) => {
        layer.setVisible(visible);
      });
    }

    // 혹시 렌더링이 완료되지 않는 경우에도 복원
    let finished = false;

    const timeout = setTimeout(() => {
      if (finished) return;
      finished = true;
      map.un("rendercomplete", onRenderComplete);
      restoreLayers();
      reject(new Error("지도 렌더링 시간 초과"));
    }, 10000);

    function onRenderComplete() {
      if (finished) return;
      finished = true;
      clearTimeout(timeout);

      try {
        const size = map.getSize();

        const output = document.createElement("canvas");
        output.width = size[0];
        output.height = size[1];

        const ctx = output.getContext("2d");

        ctx.fillStyle = "#ffffff";
        ctx.fillRect(0, 0, size[0], size[1]);

        const viewport = map.getViewport();
        const mapRect = viewport.getBoundingClientRect();

        const canvases = viewport.querySelectorAll(
          ".ol-layer canvas, canvas.ol-layer"
        );

        canvases.forEach((canvas) => {
          if (!canvas.width || !canvas.height) return;

          const parent = canvas.parentElement;

          const opacity = parent
            ? Number(getComputedStyle(parent).opacity)
            : 1;

          ctx.globalAlpha =
            Number.isFinite(opacity) ? opacity : 1;

          const transform = canvas.style.transform;

          if (transform && transform.startsWith("matrix(")) {
            const matrix = transform
              .match(/^matrix\(([^)]+)\)$/);

            if (matrix) {
              const values = matrix[1]
                .split(",")
                .map(Number);

              ctx.setTransform(...values);
            }
          } else {
            const rect = canvas.getBoundingClientRect();

            ctx.setTransform(
              rect.width / canvas.width,
              0,
              0,
              rect.height / canvas.height,
              rect.left - mapRect.left,
              rect.top - mapRect.top
            );
          }

          ctx.drawImage(canvas, 0, 0);
        });

        ctx.setTransform(1, 0, 0, 1, 0, 0);
        ctx.globalAlpha = 1;

        const png = output.toDataURL("image/png");
        resolve(png);

      } catch (error) {
        reject(error);

      } finally {
        // 캡처 후 원래 지도 화면 복원
        restoreLayers();
      }
    }

    try {
      hideRasterLayers(map.getLayers().getArray());

      map.once("rendercomplete", onRenderComplete);
      map.renderSync();

    } catch (error) {
      clearTimeout(timeout);
      map.un("rendercomplete", onRenderComplete);
      restoreLayers();
      reject(error);
    }
  });
}

// 이미지 파일 다운로드
document.getElementById("exportMapPNG")
  .addEventListener("click", async () => {
    try {
      const imageData = await captureGISMap();

      const link = document.createElement("a");
      link.href = imageData;
      link.download = "GeoAgent_GIS_Map.png";
      link.click();

      addAgentMessage(
        "현재 GIS 지도 이미지를 PNG 파일로 저장했어.",
        "bot"
      );

    } catch (error) {
      console.error("지도 이미지 저장 실패:", error);

      addAgentMessage(
        "지도 이미지 저장에 실패했어. VWorld 지도 타일의 CORS 제한일 수 있으니 콘솔 오류를 확인해 줘.",
        "bot"
      );
    }
  });
