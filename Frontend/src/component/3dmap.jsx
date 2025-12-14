import React, { useEffect, useRef } from 'react';
import maplibregl from 'maplibre-gl';
import 'maplibre-gl/dist/maplibre-gl.css';
import { X } from 'lucide-react';
import { MapboxOverlay } from '@deck.gl/mapbox';
import { ColumnLayer } from '@deck.gl/layers';
import { HeatmapLayer } from '@deck.gl/aggregation-layers';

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

const Map3D = ({ onClose, center, points, activeFilters, parameters }) => {
    const mapContainer = useRef(null);
    const map = useRef(null);
    const deckOverlay = useRef(null);
    const popupRef = useRef(null);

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
        if (map.current) return; 

        try {
            map.current = new maplibregl.Map({
                container: mapContainer.current,
                style: 'https://demotiles.maplibre.org/style.json',
                zoom: center?.zoom || 1.5,
                center: center ? [center.lon, center.lat] : [0, 0],
                attributionControl: false,
                preserveDrawingBuffer: true
            });

            popupRef.current = new maplibregl.Popup({
                closeButton: true,
                closeOnClick: false,
                offset: 15
            });

            map.current.on('style.load', () => {
                console.log('Map style loaded');
                try {
                    map.current.setProjection({
                        type: 'globe', 
                    });
                    console.log('Projection set to globe');
                } catch (e) {
                    console.error('Error setting projection:', e);
                }

                map.current.resize();
            });

            map.current.on('load', () => {
                console.log('Map fully loaded');

                const overlay = new MapboxOverlay({ layers: [], glOptions: { antialias: true } });
                map.current.addControl(overlay);
                deckOverlay.current = overlay;
                
                updateLayers();

                map.current.on('click', (e) => {
                    console.log('Map clicked:', e);
                    const { lngLat, point } = e;
 
                    const currentParams = deckOverlay.current.currentParameters || parameters || [];
                    console.log('Current Params for pick:', currentParams);

                    const pickedObject = deckOverlay.current.pickObject({
                        x: point.x,
                        y: point.y,
                        radius: 10,
                        layerIds: currentParams.map(p => `deck-column-layer-${p.key}`)
                    });
                    console.log('Pick Object result:', pickedObject);

                    const content = getPopupContent(lngLat, pickedObject, currentParams);
                    console.log('Popup Content generated:', content);

                    popupRef.current
                        .setLngLat(lngLat)
                        .setHTML(content)
                        .addTo(map.current);

                    console.log('Popup added to map');

                    if (!pickedObject || !pickedObject.object) {
                        setTimeout(() => {
                            const button = document.getElementById('query-point-button');
                            if (button) {
                                console.log('Attaching click handler to query button');
                                button.onclick = (event) => {
                                    const clickLat = event.target.getAttribute('data-lat');
                                    const clickLon = event.target.getAttribute('data-lon');
                                    console.log('Query button clicked', clickLat, clickLon);
                                    window.dispatchEvent(new CustomEvent('query:point', {
                                        detail: {
                                            query: `Find data near Lat: ${clickLat}, Lon: ${clickLon}`,
                                            lat: clickLat,
                                            lon: clickLon
                                        }
                                    }));
                                    try { popupRef.current.remove(); } catch (err) { }
                                };
                            } else {
                                console.log('Query button not found in DOM');
                            }
                        }, 50);
                    }
                });

                map.current.resize();
            });

            map.current.on('error', (e) => {
                console.error('MapLibre error:', e);
            });

        } catch (error) {
            console.error('Error initializing map:', error);
        }

        return () => {
            if (map.current) {
                map.current.remove();
                map.current = null;
            }
        }
    }, []);

    useEffect(() => {
        console.log('Map3D useEffect triggered by props change', { activeFilters, pointsLen: points?.length });
        updateLayers();
    }, [points, activeFilters, parameters]);

    useEffect(() => {
        if (map.current && center) {
            map.current.flyTo({
                center: [center.lon, center.lat],
                zoom: center.zoom || 3,
                essential: true
            });
        }
    }, [center]);

    useEffect(() => {
        const onMapCenter = (ev) => {
            const { lat, lon, zoom } = ev.detail || {};
            if (map.current && !isNaN(lat) && !isNaN(lon)) {
                map.current.flyTo({
                    center: [lon, lat],
                    zoom: zoom || 6,
                    essential: true,
                    duration: 2500 
                });
            }
        };

        const onMapReset = () => {
            if (map.current) {
                map.current.flyTo({
                    center: [75, 5], 
                    zoom: 1.5,
                    essential: true,
                    duration: 2500
                });
            }
        };

        window.addEventListener('map:center', onMapCenter);
        window.addEventListener('map:reset', onMapReset);

        return () => {
            window.removeEventListener('map:center', onMapCenter);
            window.removeEventListener('map:reset', onMapReset);
        };
    }, []);


    const updateLayers = () => {
        console.log('updateLayers execution started');
        if (!map.current || !deckOverlay.current) {
            console.log('Map or Overlay not ready');
            return;
        }
        if (!points || !activeFilters || !parameters) {
            console.log('Missing data props');
            return;
        }

        const deckLayers = [];
        let allActiveCoords = [];
        let foundActiveLayer = false;

        parameters.forEach((param, idx) => {
            const isActive = !!activeFilters[param.key];
            const dataKey = param.key;

            console.log(`Processing param: ${dataKey}, isActive: ${isActive}`);

            if (isActive) {
                foundActiveLayer = true;
                const altitude = idx * 5000;

                const dataPoints = points
                    .map(r => {
                        const value = (dataKey in r) ? r[dataKey] : null;
                        if (value === null || isNaN(Number(value))) return null;
                        const coords = [Number(r.lon), Number(r.lat), altitude];
                        allActiveCoords.push([Number(r.lon), Number(r.lat)]);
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
                        getPosition: d => [d.position[0], d.position[1]], 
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
                    new ColumnLayer({
                        id: `deck-column-layer-${dataKey}`,
                        data: dataPoints,
                        visible: true,
                        pickable: true,
                        autoHighlight: true,
                        extruded: true,
                        getPosition: d => d.position,
                        getFillColor: scatterFill,
                        getElevation: d => d.value,
                        elevationScale: 5000, 
                        radius: 2000, 
                        diskResolution: 12, 
                    })
                );
            }
        });

        console.log('Setting deck layers:', deckLayers.map(l => l.id));

        deckOverlay.current.currentParameters = parameters;
        deckOverlay.current.setProps({ layers: deckLayers });

        if (foundActiveLayer && allActiveCoords.length > 0) {
            try {
                const bounds = allActiveCoords.reduce(
                    (b, c) => b.extend(c),
                    new maplibregl.LngLatBounds(allActiveCoords[0], allActiveCoords[0])
                );
                map.current.fitBounds(bounds, { padding: 150, maxZoom: 5, duration: 2000 });
            } catch (e) {
                console.error('Error fitting bounds:', e);
            }
        } else if (!foundActiveLayer) {
            map.current.flyTo({
                center: [75, 5], 
                zoom: 1.5,
                essential: true,
                duration: 2500
            });
        }

        map.current.triggerRepaint();
    };

    return (
        <div className="w-full h-[600px] relative bg-black rounded-xl overflow-hidden shadow-md border border-gray-200">
            <div
                ref={mapContainer}
                className="absolute inset-0"
                style={{ width: '100%', height: '100%' }}
            />

            
            {onClose && (
                <button
                    onClick={onClose}
                    className="absolute top-4 right-4 bg-white/90 hover:bg-white p-2 rounded-full shadow-md z-10 transition-colors"
                >
                    <X className="w-5 h-5 text-gray-700" />
                </button>
            )}
        </div>
    );
};

export default Map3D;
