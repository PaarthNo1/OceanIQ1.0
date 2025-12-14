
import React, { useEffect, useRef } from 'react';
import { createRoot } from 'react-dom/client';
import maplibregl from 'maplibre-gl';
import 'maplibre-gl/dist/maplibre-gl.css';
import { MapboxOverlay } from '@deck.gl/mapbox';
import { ColumnLayer } from '@deck.gl/layers';
import { HeatmapLayer } from '@deck.gl/aggregation-layers';
import { Search, Save, MapPin } from 'lucide-react';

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

const PopupContent = ({ lat, lon, data, parameters, onQuery, onSave }) => {
    return (
        <div className="font-sans text-sm min-w-[200px]">
            <div className="font-bold text-[#013D47] mb-2 border-b border-gray-200 pb-1">Location Details</div>
            <div className="space-y-1 mb-3">
                <p className="text-gray-600"><span className="font-medium text-gray-800">Lat:</span> {Number(lat).toFixed(4)}</p>
                <p className="text-gray-600"><span className="font-medium text-gray-800">Lng:</span> {Number(lon).toFixed(4)}</p>
            </div>

            {data && (
                <div className="bg-gray-50 p-2 rounded mb-3 border border-gray-100 text-xs">
                    {Array.isArray(parameters) && parameters.length > 0 ? (
                        parameters.map((param, idx) => {
                            const value = data[param.key];
                            if (value === undefined || value === null) return null;
                            return (
                                <div key={idx} className="flex justify-between">
                                    <span className="font-medium text-gray-700">{param.label}:</span>
                                    <span>{Number(value).toFixed(2)} {param.unit}</span>
                                </div>
                            );
                        })
                    ) : (
                        <pre className="whitespace-pre-wrap text-gray-600">{JSON.stringify(data, null, 2)}</pre>
                    )}
                </div>
            )}

            <div className="flex gap-2 mt-2">
                <button
                    onClick={() => onQuery && onQuery({ lat, lon })}
                    className="flex-1 flex items-center justify-center gap-1 bg-[#E8F1F2] text-[#3C808B] py-1.5 rounded hover:bg-[#3C808B] hover:text-white transition-colors text-xs font-medium"
                >
                    <Search className="w-3 h-3" /> Query
                </button>
                <button
                    onClick={() => onSave && onSave({ lat, lon })}
                    className="flex-1 flex items-center justify-center gap-1 bg-[#E8F1F2] text-[#3C808B] py-1.5 rounded hover:bg-[#3C808B] hover:text-white transition-colors text-xs font-medium"
                >
                    <Save className="w-3 h-3" /> Save
                </button>
            </div>
        </div>
    );
};

const Globe3D = ({ center, points, activeFilters, parameters, className, onQuery, onSave, marker }) => {
    const mapContainer = useRef(null);
    const map = useRef(null);
    const deckOverlay = useRef(null);
    const popupRef = useRef(null);
    const popupRootRef = useRef(null);
    const markerRef = useRef(null);
    const markerRootRef = useRef(null);

    const callbacksRef = useRef({ onQuery, onSave });
    useEffect(() => {
        callbacksRef.current = { onQuery, onSave };
    }, [onQuery, onSave]);

    useEffect(() => {
        if (map.current) return;

        try {
            map.current = new maplibregl.Map({
                container: mapContainer.current,
                style: 'https://demotiles.maplibre.org/style.json',
                zoom: center?.zoom || 1.5,
                center: center ? [center.lon, center.lat] : [0, 0],
                attributionControl: false
            });

            popupRef.current = new maplibregl.Popup({
                closeButton: true,
                closeOnClick: false,
                offset: 15,
                maxWidth: '300px'
            });

            map.current.on('style.load', () => {
                try {
                    map.current.setProjection({
                        type: 'globe',
                    });
                } catch (e) {
                    console.error('Error setting projection:', e);
                }
                map.current.resize();
            });

            map.current.on('load', () => {
                const overlay = new MapboxOverlay({ layers: [], glOptions: { antialias: true } });
                map.current.addControl(overlay);
                deckOverlay.current = overlay;
                updateLayers();

                map.current.on('click', (e) => {
                    const { lngLat, point } = e;
                    const currentParams = deckOverlay.current.currentParameters || parameters || [];

                    const pickedObject = deckOverlay.current.pickObject({
                        x: point.x,
                        y: point.y,
                        radius: 10,
                        layerIds: currentParams.map(p => `deck-column-layer-${p.key}`)
                    });

                    const rowData = pickedObject?.object?.originalRow || pickedObject?.object;

                    const popupNode = document.createElement('div');

                    if (popupRootRef.current) {
                        popupRootRef.current.unmount();
                    }

                    const root = createRoot(popupNode);
                    popupRootRef.current = root;

                    root.render(
                        <PopupContent
                            lat={lngLat.lat}
                            lon={lngLat.lng}
                            data={rowData}
                            parameters={currentParams}
                            onQuery={(loc) => callbacksRef.current.onQuery && callbacksRef.current.onQuery(loc)}
                            onSave={(loc) => callbacksRef.current.onSave && callbacksRef.current.onSave(loc)}
                        />
                    );

                    popupRef.current
                        .setLngLat(lngLat)
                        .setDOMContent(popupNode)
                        .addTo(map.current);
                });

                map.current.resize();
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
        if (!map.current) return;

        if (marker) {
            if (!markerRef.current) {
                const el = document.createElement('div');
                el.className = 'marker-pin';

                const root = createRoot(el);
                markerRootRef.current = root;
                root.render(
                    <div className="relative flex items-center justify-center -translate-y-1/2">
                        <div className="relative">
                            <MapPin className="w-8 h-8 text-[#cfd9db] fill-[#275b6c] drop-shadow-lg" />
                            <div className="absolute top-full left-1/2 -translate-x-1/2 w-1.5 h-1.5 bg-black/20 rounded-full blur-[1px]"></div>
                        </div>
                    </div>
                );

                markerRef.current = new maplibregl.Marker({
                    element: el,
                    anchor: 'bottom'
                })
                    .setLngLat([marker.lon, marker.lat])
                    .addTo(map.current);
            } else {
                markerRef.current.setLngLat([marker.lon, marker.lat]);
            }
        } else {
            if (markerRef.current) {
                markerRef.current.remove();
                markerRef.current = null;
                if (markerRootRef.current) {
                    markerRootRef.current.unmount();
                    markerRootRef.current = null;
                }
            }
        }
    }, [marker]);

    const updateLayers = () => {
        if (!map.current || !deckOverlay.current) return;
        if (!points || !activeFilters || !parameters) return;

        const deckLayers = [];
        let allActiveCoords = [];
        let foundActiveLayer = false;

        parameters.forEach((param, idx) => {
            const isActive = !!activeFilters[param.key];
            const dataKey = param.key;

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

        deckOverlay.current.currentParameters = parameters;
        deckOverlay.current.setProps({ layers: deckLayers });
        map.current.triggerRepaint();
    };

    return (
        <div className={className || "w-full h-full relative"}>
            <div
                ref={mapContainer}
                className="absolute inset-0"
                style={{ width: '100%', height: '100%' }}
            />
        </div>
    );
};

export default Globe3D;
