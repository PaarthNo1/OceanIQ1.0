import { useEffect, useRef } from 'react';
import maplibregl, { LngLatBounds } from 'maplibre-gl';
import 'maplibre-gl/dist/maplibre-gl.css';

import { MapboxOverlay } from '@deck.gl/mapbox';
import { ScatterplotLayer } from '@deck.gl/layers';
import { HeatmapLayer } from '@deck.gl/aggregation-layers';

function rgbStringToArray(rgb) {
    if (!rgb) return [255, 0, 0];
    if (Array.isArray(rgb)) return rgb.map(Number);
    const digits = rgb.match && rgb.match(/\d+/g);
    if (digits && digits.length >= 3) return digits.slice(0, 3).map(Number);
    return [255, 0, 0];
}

const NAMED_COLOR_MAP = {
    red: [227, 26, 28],
    blue: [24, 43, 178],
    green: [24, 178, 43],
    purple: [100, 50, 255],
    orange: [255, 100, 0],
    cyan: [0, 150, 150],
    brown: [120, 90, 40],
    gray: [100, 100, 100],
    pink: [255, 105, 180],
    magenta: [200, 0, 100],
    teal: [0, 128, 128],
};

function getColorRange(baseColorKey) {
    const colorRanges = {
        red: [[255, 255, 178], [254, 217, 118], [253, 141, 60], [227, 26, 28], [178, 24, 43]],
        blue: [[230, 230, 255], [180, 180, 255], [120, 120, 255], [60, 60, 255], [24, 43, 178]],
        green: [[220, 255, 220], [170, 255, 170], [120, 255, 120], [60, 200, 60], [24, 178, 43]],
        purple: [[240, 220, 255], [210, 170, 255], [170, 120, 255], [120, 70, 255], [100, 50, 150]],
        orange: [[255, 240, 200], [255, 210, 140], [255, 170, 90], [255, 120, 40], [200, 70, 10]],
        cyan: [[200, 255, 255], [150, 240, 240], [100, 210, 210], [50, 170, 170], [0, 100, 100]],
        brown: [[220, 200, 170], [180, 150, 110], [140, 110, 70], [100, 70, 40], [60, 40, 10]],
        gray: [[245, 245, 245], [215, 215, 215], [180, 180, 180], [140, 140, 140], [90, 90, 90]],
        pink: [[255, 230, 240], [255, 190, 220], [255, 150, 200], [255, 110, 170], [220, 70, 130]],
        magenta: [[255, 220, 230], [240, 160, 200], [220, 100, 170], [180, 50, 130], [140, 0, 90]],
        teal: [[200, 245, 245], [150, 230, 230], [100, 215, 215], [60, 170, 170], [0, 120, 120]],
    };
    return colorRanges[baseColorKey] || colorRanges.red;
}

const DEFAULT_COLOR_KEYS = ['red', 'blue', 'green', 'orange', 'purple', 'cyan', 'brown', 'pink', 'magenta', 'teal', 'gray'];

export default function Map2D() {
    const mapContainer = useRef(null);
    const map = useRef(null);
    const deckOverlay = useRef(null);
    const popupRef = useRef(null);

    const parametersRef = useRef([]);
    const activeFiltersRef = useRef({});

    const INDIAN_OCEAN_CENTER = [75, 5];
    const DEFAULT_ZOOM = 3;


    const getPopupContent = (lngLat, pickedObject, parameters) => {
        const lat = Number(lngLat.lat).toFixed(4);
        const lon = Number(lngLat.lng).toFixed(4);

        let content = `<div style="padding: 4px 0; font-family: sans-serif; font-size: 13px;">
      <div style="font-weight: bold; color: #013D47; margin-bottom: 5px;">Observation Point</div>
      <p style="margin: 2px 0;">Lat: ${lat}</p>
      <p style="margin: 2px 0 10px;">Lng: ${lon}</p>`;

        if (pickedObject && pickedObject.object) {
            const row = pickedObject.object.originalRow || pickedObject.object;
            content += `<div style="border-top: 1px solid #ddd; padding-top: 8px;">`;
            if (Array.isArray(parameters) && parameters.length > 0) {
                parameters.forEach(param => {
                    const key = param.key;
                    const value = row && (key in row) ? row[key] : undefined;
                    if (value !== undefined && value !== null && !isNaN(Number(value))) {
                        content += `<p style="margin: 4px 0;">
                <span style="font-weight: 600;">${param.label}:</span> ${Number(value).toFixed(3)} ${param.unit || ''}
              </p>`;
                    }
                });
            } else {
                content += `<pre style="white-space:pre-wrap; font-size:12px; color:#333;">${JSON.stringify(row, null, 2)}</pre>`;
            }
            content += `</div>`;
        } else {
            content += `<div style="border-top: 1px solid #ddd; padding-top: 8px;">
        <p style="margin: 0 0 8px; color: #666;">No data found at this exact location.</p>
        <button 
            id="query-point-button"
            style="background: #3C808B; color: white; border: none; padding: 6px 10px; border-radius: 4px; cursor: pointer; font-size: 12px; width: 100%;"
            data-lat="${lat}"
            data-lon="${lon}"
        >
            Query for this Point
        </button>
      </div>`;
        }

        content += `</div>`;
        return content;
    };

    useEffect(() => {
        if (typeof window === 'undefined') return;
        if (map.current) return;
        if (!mapContainer.current) return;

        map.current = new maplibregl.Map({
            container: mapContainer.current,
            style: 'https://demotiles.maplibre.org/style.json',
            center: INDIAN_OCEAN_CENTER,
            zoom: DEFAULT_ZOOM,
            minZoom: 0,
            preserveDrawingBuffer: true,
            projection: 'mercator'
        });

        map.current.addControl(new maplibregl.NavigationControl(), 'top-right');
        map.current.addControl(new maplibregl.ScaleControl(), 'bottom-left');

        if (!popupRef.current) {
            popupRef.current = new maplibregl.Popup({
                closeButton: true,
                closeOnClick: false,
                offset: 15
            });
        }

        const ensureResize = () => {
            if (!map.current) return;
            requestAnimationFrame(() => {
                try { map.current.resize(); } catch (e) { /* ignore */ }
            });
        };

        map.current.on('load', () => {
            ensureResize();

            const overlay = new MapboxOverlay({ layers: [], glOptions: { antialias: true, preserveDrawingBuffer: true } });
            map.current.addControl(overlay);

            deckOverlay.current = overlay;

            map.current.on('click', (e) => {
                const { lngLat, point } = e;
                
                const parameters = parametersRef.current || [];
                const activeFilters = activeFiltersRef.current || {};

                const activeLayerIds = parameters
                    .filter(p => activeFilters[p.key])
                    .map(p => `deck-scatterplot-layer-${p.key}`);

                const pickedObject = deckOverlay.current.pickObject({
                    x: point.x,
                    y: point.y,
                    radius: 10,
                    layerIds: activeLayerIds
                });

                console.log('deck pick result:', pickedObject);

                const content = getPopupContent(lngLat, pickedObject, parameters);

                popupRef.current
                    .setLngLat(lngLat)
                    .setHTML(content)
                    .addTo(map.current);

                if (!pickedObject || !pickedObject.object) {
                    const button = document.getElementById('query-point-button');
                    if (button) {
                        button.onclick = (event) => {
                            const clickLat = event.target.getAttribute('data-lat');
                            const clickLon = event.target.getAttribute('data-lon');
                            window.dispatchEvent(new CustomEvent('query:point', {
                                detail: {
                                    query: `Find data near Lat: ${clickLat}, Lon: ${clickLon}`,
                                    lat: clickLat,
                                    lon: clickLon
                                }
                            }));
                            try { popupRef.current.remove(); } catch (err) { /* ignore */ }
                        };
                    }
                }
            });
        });

        const updateMapLayers = (rows, activeFilters, parameters) => {
            if (!map.current || !map.current.loaded() || !deckOverlay.current) return;

            parametersRef.current = parameters;
            activeFiltersRef.current = activeFilters;

            const deckLayers = [];
            let allActiveCoords = [];
            let foundActiveLayer = false;

            parameters.forEach((param, idx) => {
                const isActive = !!activeFilters[param.key];
                const dataKey = param.key;

                if (isActive) {
                    const dataPoints = rows
                        .map(r => {
                            let value = null;
                            const isLocationViz = (dataKey === 'location_point_viz');

                            if (isLocationViz) {
                                value = 1;
                            } else {
                                value = (dataKey in r) ? r[dataKey] : null;
                                if (value === null || isNaN(Number(value))) return null;
                            }

                            const lat = Number(r.lat);
                            const lon = Number(r.lon);

                            if (isNaN(lat) || isNaN(lon) || lat < -90 || lat > 90 || lon < -180 || lon > 180) {
                                return null;
                            }

                            const coords = [lon, lat];
                            allActiveCoords.push(coords);
                            return {
                                position: coords,
                                value: Number(value),
                                originalRow: r
                            };
                        })
                        .filter(Boolean);

                    const colorKeyCandidate = (param.color && NAMED_COLOR_MAP[param.color]) ? param.color : null;
                    const baseColorKey = colorKeyCandidate || DEFAULT_COLOR_KEYS[idx % DEFAULT_COLOR_KEYS.length];

                    const scatterRgb = NAMED_COLOR_MAP[baseColorKey] || [227, 26, 28]; 
                    const scatterFill = scatterRgb.concat(200); 

                    const colorRange = getColorRange(baseColorKey);

                    deckLayers.push(
                        new HeatmapLayer({
                            id: `deck-heatmap-layer-${dataKey}`,
                            data: dataPoints,
                            visible: true,
                            pickable: false,
                            getPosition: d => d.position,
                            getWeight: d => d.value,
                            radiusPixels: 50,
                            colorRange: colorRange,
                            intensity: 1,
                            threshold: 0.05,
                            aggregation: 'SUM',
                            opacity: 0.6,
                        })
                    );

                    deckLayers.push(
                        new ScatterplotLayer({
                            id: `deck-scatterplot-layer-${dataKey}`,
                            data: dataPoints,
                            visible: true,
                            pickable: true,
                            autoHighlight: true,
                            getPosition: d => d.position,
                            getFillColor: scatterFill,
                            getRadius: 5000,
                            radiusUnits: 'meters',
                            radiusMinPixels: 2,
                            radiusMaxPixels: 15,
                        })
                    );

                    param._colorKey = baseColorKey;

                    foundActiveLayer = true;
                }
            });

            deckOverlay.current.setProps({ layers: deckLayers });

            if (foundActiveLayer && allActiveCoords.length > 0) {
                const bounds = allActiveCoords.reduce((b, c) => b.extend(c), new LngLatBounds(allActiveCoords[0], allActiveCoords[0]));
                try {
                    map.current.fitBounds(bounds, { padding: 60, maxZoom: 8, duration: 800 });
                } catch (e) {  }
            } else if (!foundActiveLayer && rows.length > 0) {
                const fallbackData = rows.map(r => {
                    const lat = Number(r.lat);
                    const lon = Number(r.lon);
                    if (isNaN(lat) || isNaN(lon)) return null;
                    return { position: [lon, lat], originalRow: r };
                }).filter(Boolean);

                if (fallbackData.length > 0) {
                    deckLayers.push(
                        new ScatterplotLayer({
                            id: 'deck-scatterplot-layer-fallback',
                            data: fallbackData,
                            visible: true,
                            pickable: true,
                            autoHighlight: true,
                            getPosition: d => d.position,
                            getFillColor: [255, 204, 0, 200], // Yellow/Gold for generic points
                            getRadius: 8000,
                            radiusUnits: 'meters',
                            radiusMinPixels: 3,
                            radiusMaxPixels: 15,
                        })
                    );

                    const bounds = fallbackData.reduce((b, c) => b.extend(c.position), new LngLatBounds(fallbackData[0].position, fallbackData[0].position));
                    try {
                        map.current.fitBounds(bounds, { padding: 60, maxZoom: 8, duration: 800 });
                    } catch (e) { }
                } else {
                    map.current.flyTo({ center: INDIAN_OCEAN_CENTER, zoom: DEFAULT_ZOOM, duration: 800 });
                }
            } else {
                map.current.flyTo({ center: INDIAN_OCEAN_CENTER, zoom: DEFAULT_ZOOM, duration: 800 });
            }
        };

        const onOceanUpdate = (ev) => {
            try {
                const { rows = [], activeFilters = {}, parameters = [] } = ev.detail || {};
                updateMapLayers(rows, activeFilters, parameters);
            } catch (err) {
                console.error('ocean:update handler error', err);
            }
        };

        const onMapCenter = (ev) => {
            const { lat, lon, zoom } = ev.detail || {};
            if (map.current && !isNaN(lat) && !isNaN(lon)) {
                map.current.flyTo({ center: [lon, lat], zoom: zoom || 8, essential: true, duration: 800 });
            }
        };

        const onMapReset = () => {
            if (map.current) {
                map.current.flyTo({ center: INDIAN_OCEAN_CENTER, zoom: DEFAULT_ZOOM, duration: 800 });
            }
        };

        window.addEventListener('ocean:update', onOceanUpdate);
        window.addEventListener('map:center', onMapCenter);
        window.addEventListener('map:reset', onMapReset);

        const onWinResize = () => { if (map.current) map.current.resize(); };
        window.addEventListener('resize', onWinResize);

        return () => {
            window.removeEventListener('resize', onWinResize);
            window.removeEventListener('ocean:update', onOceanUpdate);
            window.removeEventListener('map:center', onMapCenter);
            window.removeEventListener('map:reset', onMapReset);
            if (map.current) {
                try { popupRef.current.remove(); } catch (e) { /* ignore */ }
                try { map.current.remove(); } catch (e) { /* ignore */ }
                map.current = null;
            }
        };
    }, []);

    return (
        <div className="w-full h-full relative">
            <div
                ref={mapContainer}
                className="absolute inset-0 bg-white"
                style={{ minHeight: '100vh' }}
            />

            <div className="absolute top-4 left-4 bg-white/90 backdrop-blur-sm px-4 py-1.5 rounded-full shadow-sm border border-gray-200 z-10 flex items-center gap-2">
                <span className="w-2.5 h-2.5 bg-[#3C808B] rounded-full animate-pulse"></span>
                <span className="text-sm font-semibold text-[#3C808B]">Indian Ocean Data View</span>
            </div>

            <div className="absolute bottom-10 left-4 bg-[#013D47] text-white rounded-md overflow-hidden flex text-sm font-medium z-10 shadow-lg">
                <button className="px-3 py-1 bg-[#6DB3C3] text-[#013D47]">2D Map</button>
                <button
                    className="px-3 py-1 hover:bg-[#025360] transition-colors"
                    onClick={() => {
                        const center = map.current ? map.current.getCenter() : { lat: INDIAN_OCEAN_CENTER[1], lng: INDIAN_OCEAN_CENTER[0] };
                        const detail = {
                            center: { lat: center.lat, lon: center.lng, zoom: map.current?.getZoom?.() ?? DEFAULT_ZOOM },
                            rows: window.__CURRENT_OCEAN_ROWS__ || [] 
                        };
                        window.dispatchEvent(new CustomEvent('map:show3d', { detail }));
                    }}
                >
                    3D Globe
                </button>

            </div>

            {}
            <style>{`
                .maplibregl-popup {
                    z-index: 9999 !important;
                }
            `}</style>

        </div>
    );
}
