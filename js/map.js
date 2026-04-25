// ============================================
// Kakao Map Integration
// ============================================

// NOTE: Replace with your Kakao Maps JavaScript key
// Get it from: https://developers.kakao.com/console/app/configurator
const KAKAOMAP_APPKEY = 'YOUR_KAKAOMAP_APPKEY';

let map = null;
let markers = [];
let infowindows = [];

export function initMap() {
  // Check if Kakao Maps is loaded
  if (typeof kakao === 'undefined' || !kakao.maps) {
    console.warn('Kakao Maps not loaded. Loading script...');
    loadKakaoMapScript();
    return;
  }

  createMap();
}

function loadKakaoMapScript() {
  const script = document.createElement('script');
  script.src = `https://dapi.kakao.com/v2/maps/sdk.js?appkey=${KAKAOMAP_APPKEY}&autoload=false`;
  script.async = true;
  script.onload = () => {
    kakao.maps.load(() => {
      createMap();
    });
  };
  document.head.appendChild(script);
}

function createMap() {
  const mapContainer = document.getElementById('map');
  const placeholder = document.getElementById('mapPlaceholder');

  if (!mapContainer) return;

  // Cheonan center coordinates (충청남도 천안시)
  const center = new kakao.maps.LatLng(36.815, 127.158);

  const options = {
    center,
    level: 9,
    mapTypeId: kakao.maps.MapTypeId.HYBRID,
  };

  map = new kakao.maps.Map(mapContainer, options);

  if (placeholder) {
    placeholder.style.display = 'none';
  }

  // Add map drag zoom
  kakao.maps.event.addListener(map, 'click', () => {
    // Map interaction
  });
}

// Update markers on map
export function updateMapMarkers(venues) {
  if (!map) return;
  clearMarkers();

  if (!venues || venues.length === 0) return;

  const lang = localStorage.getItem('lang') || 'ko';

  venues.forEach((venue) => {
    if (!venue.latitude || !venue.longitude) return;

    const name = venue[`name_${lang}`] || venue.name_ko || venue.name_en || '이름없음';
    const address = venue.address || '';

    // Create marker image
    const markerImage = new kakao.maps.MarkerImage(
      'https://t1.daumcdn.net/localimg/localimages/07/mapapidoc/marker_red.png',
      new kakao.maps.Size(36, 37),
      { offset: new kakao.maps.Point(18, 37) }
    );

    const position = new kakao.maps.LatLng(venue.latitude, venue.longitude);

    const marker = new kakao.maps.Marker({
      position,
      image: markerImage,
      title: name,
    });

    marker.setMap(map);
    markers.push(marker);

    // Create infowindow
    const content = `
      <div style="padding:12px; min-width:200px;">
        <strong style="font-size:14px;">${name}</strong>
        <p style="margin:6px 0 0; font-size:12px; color:#666;">${address}</p>
        <a href="https://map.kakao.com/link/map/${encodeURIComponent(name)},${venue.latitude},${venue.longitude}"
           target="_blank"
           style="display:inline-block; margin-top:8px; font-size:12px; color:#0068dd;">
          큰지도보기
        </a>
      </div>
    `;

    const infowindow = new kakao.maps.InfoWindow({
      content,
      removable: true,
    });

    infowindows.push(infowindow);

    // Click marker to show infowindow
    kakao.maps.event.addEventListener(marker, 'click', () => {
      // Close all other infowindows
      infowindows.forEach((iw) => iw.close());
      infowindow.open(map, marker);
    });
  });

  // Fit map to show all markers
  if (markers.length > 0) {
    const bounds = new kakao.maps.LatLngBounds();
    markers.forEach((marker) => {
      bounds.extend(marker.getPosition());
    });
    map.setBounds(bounds, 40, 40, 40, 40);
  }
}

// Clear all markers
function clearMarkers() {
  markers.forEach((marker) => marker.setMap(null));
  markers = [];
  infowindows.forEach((iw) => iw.close());
  infowindows = [];
}

// Pan to venue on map
export function panToVenue(latitude, longitude) {
  if (!map) return;

  const position = new kakao.maps.LatLng(latitude, longitude);
  map.panTo(position);
  map.setLevel(5);
}

// Add "my location" button
export function addMyLocationButton() {
  if (!map) return;

  const MyLocationControl = () => {};

  MyLocationControl.prototype = new kakao.maps.Control();

  MyLocationControl.prototype.initialize = function () {
    const button = document.createElement('button');
    button.className = 'map-my-location-btn';
    button.innerHTML = '<i data-lucide="crosshair" style="width:20px;height:20px"></i>';
    button.style.cssText = `
      width:40px; height:40px; border:none; border-radius:8px;
      background:#fff; box-shadow:0 2px 8px rgba(0,0,0,0.15);
      cursor:pointer; display:flex; align-items:center; justify-content:center;
    `;
    button.onclick = () => getMyLocation();
    this.getContainer().appendChild(button);
  };

  MyLocationControl.prototype.getContainer = function () {
    const div = document.createElement('div');
    div.style.cssText = 'position:absolute; right:12px; top:12px; z-index:2;';
    return div;
  };

  map.addControl(new MyLocationControl(), kakao.maps.ControlPosition.TOPRIGHT);

  if (typeof lucide !== 'undefined') {
    lucide.createIcons();
  }
}

function getMyLocation() {
  if (!navigator.geolocation) {
    alert('브라우저가 위치 정보를 지원하지 않습니다.');
    return;
  }

  navigator.geolocation.getCurrentPosition(
    (pos) => {
      const lat = pos.coords.latitude;
      const lng = pos.coords.longitude;
      panToVenue(lat, lng);
    },
    (err) => {
      console.warn('Geolocation error:', err);
      alert('위치 정보를 가져올 수 없어요.');
    }
  );
}
