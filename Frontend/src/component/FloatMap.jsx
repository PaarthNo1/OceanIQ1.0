import React, { useEffect, useRef, useState, useMemo } from 'react';
import maplibregl, { LngLatBounds } from 'maplibre-gl';
import 'maplibre-gl/dist/maplibre-gl.css';
import { MapboxOverlay } from '@deck.gl/mapbox';
import { IconLayer, ScatterplotLayer, PathLayer, PolygonLayer } from '@deck.gl/layers';
import { ScenegraphLayer } from '@deck.gl/mesh-layers';
import argoFloatModelUrl from '../Assets/Argo.glb?url';

const INDIAN_OCEAN_CENTER = [75, 5];
const DEFAULT_ZOOM = 3;

const ANIMATION_DURATION = 10000; 
const FLOAT_MODEL_SCALE = 50000; 
const FLOAT_MODEL_SIZE_SCALE_MIN = 30000; 
const FLOAT_MODEL_SIZE_SCALE_MAX = 100000; 

export default function FloatMap({
    floats = [],
    selectedFloat = null,
    onFloatSelect,
    onRadarSearch,
    showTrajectory = true, 
    dateFilter = { startDate: null, endDate: null },
    isFindingNearest = false,
    nearestFloats = [],
    radarCenter = null,
    radarRadius = null,
    isLoadingDetails = false,
    nearestFloatsFilter = 'all' 
}) {
    const mapContainer = useRef(null);
    const map = useRef(null);
    const deckOverlay = useRef(null);
    const [viewState, setViewState] = useState({
        longitude: INDIAN_OCEAN_CENTER[0],
        latitude: INDIAN_OCEAN_CENTER[1],
        zoom: DEFAULT_ZOOM
    });

    const [dragStart, setDragStart] = useState(null);
    const [dragCurrent, setDragCurrent] = useState(null);
    const [isRadarMode, setIsRadarMode] = useState(false);
    const [hoverInfo, setHoverInfo] = useState(null);
    const [pinnedHoverInfo, setPinnedHoverInfo] = useState(null); 
    const [floatHoverInfo, setFloatHoverInfo] = useState(null); 

    const [animProgress, setAnimProgress] = useState(1); 
    const [isAnimating, setIsAnimating] = useState(false);

    const createCirclePolygon = (center, radiusKm, points = 64) => {
        if (!center) return [];
        const coords = [];
        const [lon, lat] = center;
        const kmPerDegreeLat = 111.32;
        const kmPerDegreeLon = 111.32 * Math.cos(lat * Math.PI / 180);

        for (let i = 0; i < points; i++) {
            const theta = (i / points) * 2 * Math.PI;
            const dx = (radiusKm * Math.cos(theta)) / kmPerDegreeLon;
            const dy = (radiusKm * Math.sin(theta)) / kmPerDegreeLat;
            coords.push([lon + dx, lat + dy]);
        }
        coords.push(coords[0]); 
        return [{ contour: coords }];
    };

    const getDistance = (p1, p2) => {
        if (!p1 || !p2) return 0;
        const R = 6371; 
        const dLat = (p2[1] - p1[1]) * Math.PI / 180;
        const dLon = (p2[0] - p1[0]) * Math.PI / 180;
        const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
            Math.cos(p1[1] * Math.PI / 180) * Math.cos(p2[1] * Math.PI / 180) *
            Math.sin(dLon / 2) * Math.sin(dLon / 2);
        const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
        return R * c;
    };

    const handleDeckClick = (info) => {
        if (isRadarMode) return; 
        if (info.object) {
            setFloatHoverInfo({ ...info.object, x: info.x, y: info.y });
        }
    };

    const handleDragStart = (info) => {
        if (!isRadarMode) return;
        setDragStart(info.coordinate);
        setDragCurrent(info.coordinate);
        
        if (map.current) map.current.dragPan.disable();
    };

    const handleDragMove = (info) => {
        if (!isRadarMode || !dragStart) return;
        setDragCurrent(info.coordinate);
    };

    const handleDragEnd = (info) => {
        if (!isRadarMode || !dragStart) return;

        const radius = getDistance(dragStart, info.coordinate);
        if (radius > 0 && onRadarSearch) {
            onRadarSearch({ lat: dragStart[1], lon: dragStart[0] }, radius);
        }

        setDragStart(null);
        setDragCurrent(null);
        setIsRadarMode(false); 
        if (map.current) map.current.dragPan.enable();
    };

    useEffect(() => {
        if (map.current) return;

        map.current = new maplibregl.Map({
            container: mapContainer.current,
            style: 'https://demotiles.maplibre.org/style.json', 
            center: [viewState.longitude, viewState.latitude],
            zoom: viewState.zoom,
            attributionControl: false,
            pitch: 0,
            bearing: 0
        });

        map.current.addControl(new maplibregl.NavigationControl(), 'top-left');

        const overlay = new MapboxOverlay({
            layers: [],
            glOptions: { antialias: true, preserveDrawingBuffer: true }
        });

        map.current.addControl(overlay);
        deckOverlay.current = overlay;

        map.current.on('load', () => {
            updateLayers();
        });

        return () => {
            if (map.current) {
                map.current.remove();
                map.current = null;
            }
        };
    }, []);

    const visiblePath = useMemo(() => {
        if (!selectedFloat || !selectedFloat.trajectory) return [];

        const { startDate, endDate } = dateFilter;

        const filteredHistory = selectedFloat.trajectory
            .filter(point => {
                if (!point.date) return true;
                const pDate = new Date(point.date);
                if (startDate && pDate < new Date(startDate)) return false;
                if (endDate && pDate > new Date(endDate)) return false;
                return true;
            })
            .sort((a, b) => new Date(a.date) - new Date(b.date)); 

        const segments = [];
        const totalPoints = filteredHistory.length;

        if (totalPoints < 2) return [];

        for (let i = 0; i < totalPoints - 1; i++) {
            const current = filteredHistory[i];
            const next = filteredHistory[i + 1];

            const opacity = 0.3 + ((i + 1) / totalPoints) * 0.7;

            segments.push({
                start: [Number(current.lon), Number(current.lat)],
                end: [Number(next.lon), Number(next.lat)],
                opacity: opacity,
                date: next.date, 
                lat: next.lat,
                lon: next.lon
            });
        }

        return segments;

    }, [selectedFloat, dateFilter]);

    const getBearing = (start, end) => {
        if (!start || !end) return 0;
        const startLat = start.lat * Math.PI / 180;
        const startLng = start.lon * Math.PI / 180;
        const endLat = end.lat * Math.PI / 180;
        const endLng = end.lon * Math.PI / 180;

        const y = Math.sin(endLng - startLng) * Math.cos(endLat);
        const x = Math.cos(startLat) * Math.sin(endLat) -
            Math.sin(startLat) * Math.cos(endLat) * Math.cos(endLng - startLng);
        const brng = Math.atan2(y, x);
        return (brng * 180 / Math.PI + 360) % 360;
    };

    const getAnimatedPoint = (trajectory, t) => {
        if (!trajectory || trajectory.length === 0) return null;
        if (trajectory.length === 1) return { ...trajectory[0], bearing: 0 };
        if (t >= 1) {
            const last = trajectory[trajectory.length - 1];
            const prev = trajectory[trajectory.length - 2];
            return { ...last, bearing: getBearing(prev, last) };
        }

        const scaled = t * (trajectory.length - 1);
        const i = Math.floor(scaled);
        const frac = scaled - i;

        const a = trajectory[i];
        const b = trajectory[Math.min(i + 1, trajectory.length - 1)];

        if (!a || !b || typeof a.lat === 'undefined' || typeof a.lon === 'undefined') {
            return { ...trajectory[trajectory.length - 1], bearing: 0 };
        }

        const bearing = getBearing(a, b);

        return {
            lat: a.lat + (b.lat - a.lat) * frac,
            lon: a.lon + (b.lon - a.lon) * frac,
            date: b.date, 
            bearing: bearing,
            ...b 
        };
    };

    useEffect(() => {
        const trajectory = selectedFloat?.trajectory;

        if (!trajectory || trajectory.length < 2 || !showTrajectory) {
            setAnimProgress(1); 
            setIsAnimating(false);
            return;
        }

        setAnimProgress(0);
        setIsAnimating(true);

        const startTime = performance.now();
        let frameId;

        const animationLoop = (currentTime) => {
            const elapsed = currentTime - startTime;
            const progress = Math.min(elapsed / ANIMATION_DURATION, 1);

            setAnimProgress(progress);

            if (progress < 1) {
                frameId = requestAnimationFrame(animationLoop);
            } else {
                setIsAnimating(false);
            }
        };

        frameId = requestAnimationFrame(animationLoop);

        return () => {
            if (frameId) {
                cancelAnimationFrame(frameId);
            }
        };
    }, [selectedFloat?.id, showTrajectory]); 


    useEffect(() => {
        if (!map.current || !isFindingNearest || !radarCenter || !radarRadius) return;

        const el = document.createElement('div');
        el.className = 'radar-marker';

        el.innerHTML = `
            <div class="radar-container">
                <div class="radar-sweep"></div>
                <div class="radar-pulse-ring radar-pulse-1"></div>
                <div class="radar-pulse-ring radar-pulse-2"></div>
                <div class="radar-pulse-ring radar-pulse-3"></div>
                <div class="radar-circle-outer"></div>
                <div class="radar-circle-mid"></div>
                <div class="radar-circle-inner"></div>
                <div class="radar-core">
                    <div class="radar-dot"></div>
                </div>
            </div>
            <style>
                .radar-marker {
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    pointer-events: none;
                }
                .radar-container {
                    position: relative;
                    width: 100%;
                    height: 100%;
                    border-radius: 50%;
                    border: 3px solid rgba(109, 179, 195, 0.8);
                    box-shadow: 
                        0 0 30px rgba(109, 179, 195, 0.6),
                        0 0 60px rgba(109, 179, 195, 0.4),
                        inset 0 0 30px rgba(109, 179, 195, 0.2);
                    overflow: visible;
                    background: radial-gradient(
                        circle at center,
                        rgba(109, 179, 195, 0.15) 0%,
                        rgba(4, 99, 113, 0.1) 50%,
                        rgba(1, 61, 71, 0.05) 100%
                    );
                    backdrop-filter: blur(2px);
                }
                .radar-sweep {
                    position: absolute;
                    top: 0;
                    left: 0;
                    width: 100%;
                    height: 100%;
                    border-radius: 50%;
                    background: conic-gradient(
                        from 0deg,
                        transparent 0deg,
                        rgba(109, 179, 195, 0.05) 40deg,
                        rgba(109, 179, 195, 0.2) 70deg,
                        rgba(109, 179, 195, 0.6) 85deg,
                        rgba(4, 99, 113, 0.8) 90deg,
                        transparent 95deg
                    );
                    animation: radar-spin 3s linear infinite;
                }
                .radar-pulse-ring {
                    position: absolute;
                    top: 50%;
                    left: 50%;
                    transform: translate(-50%, -50%);
                    border-radius: 50%;
                    border: 2px solid rgba(109, 179, 195, 0.6);
                    animation: radar-pulse 2s ease-out infinite;
                }
                .radar-pulse-1 {
                    width: 20%;
                    height: 20%;
                    animation-delay: 0s;
                }
                .radar-pulse-2 {
                    width: 20%;
                    height: 20%;
                    animation-delay: 0.7s;
                }
                .radar-pulse-3 {
                    width: 20%;
                    height: 20%;
                    animation-delay: 1.4s;
                }
                .radar-circle-outer {
                    position: absolute;
                    top: 50%;
                    left: 50%;
                    transform: translate(-50%, -50%);
                    width: 80%;
                    height: 80%;
                    border-radius: 50%;
                    border: 2px solid rgba(109, 179, 195, 0.4);
                }
                .radar-circle-mid {
                    position: absolute;
                    top: 50%;
                    left: 50%;
                    transform: translate(-50%, -50%);
                    width: 55%;
                    height: 55%;
                    border-radius: 50%;
                    border: 2px solid rgba(109, 179, 195, 0.5);
                }
                .radar-circle-inner {
                    position: absolute;
                    top: 50%;
                    left: 50%;
                    transform: translate(-50%, -50%);
                    width: 30%;
                    height: 30%;
                    border-radius: 50%;
                    border: 2px solid rgba(109, 179, 195, 0.6);
                    background: radial-gradient(
                        circle,
                        rgba(109, 179, 195, 0.3) 0%,
                        transparent 70%
                    );
                }
                .radar-core {
                    position: absolute;
                    top: 50%;
                    left: 50%;
                    transform: translate(-50%, -50%);
                    width: 24px;
                    height: 24px;
                    background: radial-gradient(
                        circle,
                        rgba(109, 179, 195, 0.8) 0%,
                        rgba(109, 179, 195, 0.4) 50%,
                        transparent 100%
                    );
                    border-radius: 50%;
                    animation: core-glow 2s ease-in-out infinite;
                }
                .radar-dot {
                    position: absolute;
                    top: 50%;
                    left: 50%;
                    transform: translate(-50%, -50%);
                    width: 10px;
                    height: 10px;
                    background: linear-gradient(135deg, #6DB3C3 0%, #046371 100%);
                    border-radius: 50%;
                    box-shadow: 
                        0 0 10px #6DB3C3,
                        0 0 20px rgba(109, 179, 195, 0.6),
                        0 0 30px rgba(109, 179, 195, 0.4);
                }
                @keyframes radar-spin {
                    from { transform: rotate(0deg); }
                    to { transform: rotate(360deg); }
                }
                @keyframes radar-pulse {
                    0% {
                        width: 20%;
                        height: 20%;
                        opacity: 1;
                    }
                    100% {
                        width: 100%;
                        height: 100%;
                        opacity: 0;
                    }
                }
                @keyframes core-glow {
                    0%, 100% {
                        box-shadow: 0 0 15px rgba(109, 179, 195, 0.8);
                    }
                    50% {
                        box-shadow: 0 0 25px rgba(109, 179, 195, 1), 0 0 35px rgba(4, 99, 113, 0.6);
                    }
                }
            </style>
        `;

        const updateSize = () => {
            const zoom = map.current.getZoom();
            const lat = radarCenter.lat;
            const metersPerPixel = 40075016.686 * Math.cos(lat * Math.PI / 180) / Math.pow(2, zoom + 8);
            const radiusMeters = radarRadius * 1000;
            const diameterPixels = (radiusMeters * 2) / metersPerPixel;

            el.style.width = `${diameterPixels}px`;
            el.style.height = `${diameterPixels}px`;
        };

        updateSize();

        const marker = new maplibregl.Marker({
            element: el,
            anchor: 'center'
        })
            .setLngLat([radarCenter.lon, radarCenter.lat])
            .addTo(map.current);

        map.current.on('zoom', updateSize);

        return () => {
            marker.remove();
            if (map.current) {
                map.current.off('zoom', updateSize);
            }
        };
    }, [isFindingNearest, radarCenter, radarRadius]);

    useEffect(() => {
        updateLayers();
    }, [floats, selectedFloat, dragStart, dragCurrent, isRadarMode, showTrajectory, visiblePath, hoverInfo, isFindingNearest, nearestFloats, radarCenter, radarRadius, floatHoverInfo, nearestFloatsFilter, animProgress, isAnimating]);

    const updateLayers = () => {
        if (!deckOverlay.current) return;

        const layers = [];

        if (!selectedFloat && !isFindingNearest) {
            const floatData = floats.map(f => ({
                position: [Number(f.lon), Number(f.lat)],
                ...f
            }));

            layers.push(
                new ScatterplotLayer({
                    id: 'floats-layer',
                    data: floatData,
                    pickable: !isRadarMode,
                    opacity: nearestFloats.length > 0 ? 0 : 0.8,
                    stroked: true,
                    filled: true,
                    radiusScale: 1,
                    radiusMinPixels: 8, 
                    radiusMaxPixels: 15,
                    lineWidthMinPixels: 2,
                    getPosition: d => d.position,
                    getFillColor: d => d.status === 'Active' ? [109, 179, 195] : [218, 230, 239, 150],
                    getLineColor: [255, 255, 255],
                    getRadius: 8000, 
                    onClick: handleDeckClick,
                    autoHighlight: !isRadarMode,
                    highlightColor: [255, 255, 0, 128]
                })
            );
        }

        if (nearestFloats && nearestFloats.length > 0) {
            
            const filteredFloats = nearestFloats.filter(f => {
                if (nearestFloatsFilter === 'all') return true;
                if (nearestFloatsFilter === 'active') return f.status?.toLowerCase() === 'active';
                return f.status?.toLowerCase() !== 'active';
            });

            const nearestData = filteredFloats.map(f => ({
                position: [Number(f.lon), Number(f.lat)],
                ...f
            }));

            layers.push(
                new ScatterplotLayer({
                    id: 'nearest-floats-layer',
                    data: nearestData,
                    pickable: true,
                    opacity: 1,
                    stroked: true,
                    filled: true,
                    radiusScale: 1,
                    radiusMinPixels: 10, 
                    radiusMaxPixels: 18,
                    lineWidthMinPixels: 3,
                    getPosition: d => d.position,
                    getFillColor: d => d.status === 'Active' ? [144, 238, 144] : [169, 169, 169], 
                    getLineColor: [255, 255, 255],
                    getRadius: 10000, 
                    onClick: handleDeckClick,
                    autoHighlight: true,
                    highlightColor: [255, 255, 0, 200]
                })
            );
        }

        if (nearestFloats.length > 0 && radarCenter && radarRadius) {
            const boundaryCircle = createCirclePolygon([radarCenter.lon, radarCenter.lat], radarRadius);

            layers.push(
                new PolygonLayer({
                    id: 'search-boundary-circle',
                    data: boundaryCircle,
                    pickable: false,
                    stroked: true,
                    filled: true,
                    wireframe: true,
                    lineWidthMinPixels: 3,
                    getPolygon: d => d.contour,
                    getFillColor: [109, 179, 195, 20], 
                    getLineColor: [109, 179, 195, 200], 
                    getLineWidth: 3
                })
            );
        }

        if (selectedFloat) {
            if (showTrajectory && visiblePath.length > 0) {
                layers.push(
                    new PathLayer({
                        id: 'float-trajectory',
                        data: visiblePath,
                        pickable: true, 
                        widthMinPixels: 4, 
                        getPath: d => [d.start, d.end], 
                        getColor: d => [109, 179, 195, d.opacity * 255], 
                        opacity: 1, 
                        getWidth: 1,
                        capRounded: true,
                        jointRounded: true,
                        onHover: info => setHoverInfo(info)
                    })
                );

                const startPoint = visiblePath[0];
                if (startPoint) {
                    layers.push(
                        new ScatterplotLayer({
                            id: 'trajectory-start',
                            data: [{ position: startPoint.start }],
                            pickable: false,
                            stroked: true,
                            filled: true,
                            radiusScale: 1,
                            radiusMinPixels: 3,
                            getPosition: d => d.position,
                            getFillColor: [255, 255, 255],
                            getLineColor: [109, 179, 195],
                            getLineWidth: 2,
                            getRadius: 3000
                        })
                    );
                }
            }

            if (showTrajectory && selectedFloat.trajectory && selectedFloat.trajectory.length > 0) {
                const trajectory = selectedFloat.trajectory;
                const rawPoint = getAnimatedPoint(trajectory, animProgress);
                const animatedPoint = rawPoint ? {
                    ...rawPoint,
                    id: selectedFloat.id || selectedFloat.float_id,
                    status: selectedFloat.status,
                    cycle: selectedFloat.cycle || selectedFloat.last_cycle
                } : null;

                if (animatedPoint && animatedPoint.lat && animatedPoint.lon) {
                    const zoom = map.current?.getZoom() || DEFAULT_ZOOM;
                    const dynamicScale = FLOAT_MODEL_SCALE * Math.pow(1.5, zoom - DEFAULT_ZOOM);
                    const clampedScale = Math.max(
                        FLOAT_MODEL_SIZE_SCALE_MIN,
                        Math.min(FLOAT_MODEL_SIZE_SCALE_MAX, dynamicScale)
                    );

                    const currentTime = Date.now();
                    const bobbingSpeed = 0.002; 
                    const bobbingAmplitude = 500; 
                    const verticalOffset = Math.sin(currentTime * bobbingSpeed) * bobbingAmplitude;

                    const rotationSpeed = 0.0015;
                    const pitchOscillation = Math.sin(currentTime * rotationSpeed) * 5; 
                    const rollOscillation = Math.cos(currentTime * rotationSpeed * 0.8) * 8; 

                    const bearing = animatedPoint.bearing || 0;

                    layers.push(
                        new ScatterplotLayer({
                            id: 'argo-float-shadow',
                            data: [animatedPoint],
                            getPosition: d => [d.lon, d.lat],
                            getRadius: clampedScale * 0.4, 
                            getFillColor: [0, 0, 0, 100], 
                            radiusScale: 1,
                            pickable: false
                        }),
                        new ScenegraphLayer({
                            id: 'argo-float-3d',
                            data: [animatedPoint],
                            scenegraph: argoFloatModelUrl,
                            getPosition: d => [d.lon, d.lat, 1000 + verticalOffset], 
                            getOrientation: d => [90 + pitchOscillation, -bearing, rollOscillation], 
                            sizeScale: clampedScale,
                            _lighting: 'pbr',
                            pickable: true,
                            onClick: handleDeckClick,
                            updateTriggers: {
                                getPosition: currentTime,
                                getOrientation: currentTime
                            }
                        })
                    );
                }
            }

            const currentPos = [Number(selectedFloat.lon), Number(selectedFloat.lat)];

            layers.push(
                new ScatterplotLayer({
                    id: 'selected-float-pulse',
                    data: [{ position: currentPos }],
                    pickable: false,
                    stroked: true,
                    filled: true,
                    radiusScale: 1,
                    lineWidthMinPixels: 2,
                    getPosition: d => d.position,
                    getFillColor: [109, 179, 195, 255], 
                    getLineColor: [255, 255, 255, 255], 
                    getRadius: 8000, 
                    getLineWidth: 2
                }),
                new ScatterplotLayer({
                    id: 'selected-float-pulse-outer',
                    data: [{ position: currentPos }],
                    pickable: false,
                    stroked: false,
                    filled: true,
                    radiusScale: 1,
                    getPosition: d => d.position,
                    getFillColor: [109, 179, 195, 80], 
                    getRadius: 15000, 
                })
            );
        }

        if (isRadarMode && dragStart && dragCurrent) {
            const radius = getDistance(dragStart, dragCurrent);
            const circleData = createCirclePolygon(dragStart, radius);

            layers.push(
                new PolygonLayer({
                    id: 'radar-circle',
                    data: circleData,
                    pickable: false,
                    stroked: true,
                    filled: true,
                    wireframe: true,
                    lineWidthMinPixels: 2,
                    getPolygon: d => d.contour,
                    getFillColor: [109, 179, 195, 50], 
                    getLineColor: [109, 179, 195, 200],
                    getLineWidth: 2
                })
            );
        }

        deckOverlay.current.setProps({ layers });
    };

    return (
        <div className="w-full h-full relative bg-black" onClick={() => setFloatHoverInfo(null)}>
            <div ref={mapContainer} className="w-full h-full" />

            {floatHoverInfo && (
                <div
                    className="absolute z-50 bg-[#013D47] rounded-lg shadow-2xl border-2 border-[#6DB3C3] pointer-events-auto"
                    style={{
                        left: floatHoverInfo.x + 15,
                        top: floatHoverInfo.y - 80,
                        minWidth: '220px'
                    }}
                    onClick={(e) => e.stopPropagation()} 
                >
                    <div className="p-3 space-y-2">
                        
                        <div className="flex items-center justify-between border-b border-[#6DB3C3]/30 pb-2">
                            <div className="text-sm font-bold text-[#DAE6EF]">Float #{floatHoverInfo.id || floatHoverInfo.float_id}</div>
                            <span className={`px-2 py-0.5 rounded text-[9px] font-bold uppercase ${floatHoverInfo.status === 'Active'
                                ? 'bg-[#6DB3C3]/20 text-[#6DB3C3] border border-[#6DB3C3]/50'
                                : 'bg-gray-700 text-gray-400 border border-gray-600'
                                }`}>
                                {floatHoverInfo.status}
                            </span>
                        </div>

                       
                        <div className="space-y-1.5 text-xs">
                            <div className="flex justify-between">
                                <span className="text-[#6DB3C3] font-semibold">Location:</span>
                                <span className="text-[#DAE6EF] font-mono text-[10px]">
                                    {floatHoverInfo.lat?.toFixed(2)}°, {floatHoverInfo.lon?.toFixed(2)}°
                                </span>
                            </div>
                            {(floatHoverInfo.cycle || floatHoverInfo.last_cycle) && (
                                <div className="flex justify-between">
                                    <span className="text-[#6DB3C3] font-semibold">Cycle:</span>
                                    <span className="text-[#DAE6EF] font-bold">
                                        {floatHoverInfo.cycle || floatHoverInfo.last_cycle}
                                    </span>
                                </div>
                            )}
                        </div>

                        
                        <button
                            onClick={() => onFloatSelect(floatHoverInfo)}
                            disabled={isLoadingDetails}
                            className={`w-full mt-2 py-1.5 bg-[#046371] hover:bg-[#6DB3C3] hover:text-[#013D47] text-[#DAE6EF] text-xs font-bold rounded transition-all flex items-center justify-center gap-1 border border-[#6DB3C3]/50 ${isLoadingDetails ? 'opacity-50 cursor-not-allowed' : ''}`}
                        >
                            {isLoadingDetails ? (
                                <>
                                    <svg className="animate-spin h-3 w-3" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                    </svg>
                                    Loading...
                                </>
                            ) : (
                                'View Details'
                            )}
                        </button>
                    </div>
                </div>
            )}

            {(hoverInfo?.object || pinnedHoverInfo) && (() => {
                const info = pinnedHoverInfo || hoverInfo;
                const point = info.object;

                const trajectory = selectedFloat?.trajectory || [];
                const pointIndex = trajectory.findIndex(p =>
                    p.lat === point.lat && p.lon === point.lon && p.date === point.date
                );
                const isLatest = pointIndex === trajectory.length - 1;
                const totalPoints = trajectory.length;

                let distanceDelta = null;
                let timeDelta = null;
                if (pointIndex > 0) {
                    const prevPoint = trajectory[pointIndex - 1];
                    
                    const R = 6371;
                    const dLat = (point.lat - prevPoint.lat) * Math.PI / 180;
                    const dLon = (point.lon - prevPoint.lon) * Math.PI / 180;
                    const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
                        Math.cos(prevPoint.lat * Math.PI / 180) * Math.cos(point.lat * Math.PI / 180) *
                        Math.sin(dLon / 2) * Math.sin(dLon / 2);
                    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
                    distanceDelta = R * c;

                    const timeDiff = new Date(point.date) - new Date(prevPoint.date);
                    timeDelta = timeDiff / (1000 * 60 * 60 * 24);
                }

                const date = new Date(point.date);
                const formattedDate = date.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
                const formattedTime = date.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit', timeZone: 'UTC' });

                return (
                    <div
                        className="absolute z-50 bg-[#013D47]/95 backdrop-blur-md text-[#DAE6EF] text-xs rounded-xl shadow-2xl border-2 border-[#6DB3C3]/50"
                        style={{
                            left: info.x + 15,
                            top: info.y - 100,
                            minWidth: '280px',
                            pointerEvents: pinnedHoverInfo ? 'auto' : 'none'
                        }}
                        onDoubleClick={() => setPinnedHoverInfo(info)}
                    >
                        
                        <div className="bg-gradient-to-r from-[#046371]/40 to-[#013D47]/40 px-3 py-2 border-b border-[#6DB3C3]/30 rounded-t-xl flex items-center justify-between">
                            <div className="flex items-center gap-2">
                                <svg className="w-4 h-4 text-[#6DB3C3]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <circle cx="12" cy="12" r="10" strokeWidth="2" />
                                    <path d="M12 6v6l4 2" strokeWidth="2" strokeLinecap="round" />
                                </svg>
                                <span className="font-bold text-[#6DB3C3]">Profile #{pointIndex + 1}</span>
                                {isLatest && (
                                    <span className="px-1.5 py-0.5 bg-[#6DB3C3]/20 text-[#6DB3C3] border border-[#6DB3C3]/50 text-[9px] font-bold uppercase rounded">Latest</span>
                                )}
                            </div>
                            {pinnedHoverInfo && (
                                <button
                                    onClick={() => setPinnedHoverInfo(null)}
                                    className="text-[#6DB3C3] hover:text-white transition-colors"
                                    title="Unpin"
                                >
                                    <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                                    </svg>
                                </button>
                            )}
                        </div>

                        
                        <div className="p-3 space-y-3">
                            
                            <div className="flex items-start gap-2">
                                <svg className="w-3.5 h-3.5 text-[#6DB3C3] mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <circle cx="12" cy="12" r="10" strokeWidth="2" />
                                    <path d="M12 6v6l4 2" strokeWidth="2" strokeLinecap="round" />
                                </svg>
                                <div className="flex-1">
                                    <div className="text-[#DAE6EF] font-medium">{formattedDate}, {formattedTime} UTC</div>
                                    <div className="text-[#6DB3C3]/70 text-[10px] mt-0.5">Point {pointIndex + 1} of {totalPoints}</div>
                                </div>
                            </div>

                            
                            <div className="flex items-start gap-2">
                                <svg className="w-3.5 h-3.5 text-[#6DB3C3] mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                                </svg>
                                <div className="flex-1">
                                    <div className="grid grid-cols-2 gap-2 font-mono text-[11px]">
                                        <div>
                                            <div className="text-[#6DB3C3]/70 text-[9px] uppercase tracking-wide">LAT</div>
                                            <div className="text-[#DAE6EF] font-semibold">{point.lat?.toFixed(4)}°</div>
                                        </div>
                                        <div>
                                            <div className="text-[#6DB3C3]/70 text-[9px] uppercase tracking-wide">LON</div>
                                            <div className="text-[#DAE6EF] font-semibold">{point.lon?.toFixed(4)}°</div>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            
                            {(distanceDelta !== null || timeDelta !== null) && (
                                <div className="flex items-start gap-2 pt-2 border-t border-[#6DB3C3]/20">
                                    <svg className="w-3.5 h-3.5 text-[#6DB3C3] mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
                                    </svg>
                                    <div className="flex-1 space-y-1">
                                        {distanceDelta !== null && (
                                            <div className="text-[#DAE6EF] text-[11px]">
                                                <span className="text-[#6DB3C3]/70">Δ Distance:</span> <span className="text-[#DAE6EF] font-semibold">{distanceDelta.toFixed(1)} km</span>
                                            </div>
                                        )}
                                        {timeDelta !== null && (
                                            <div className="text-[#DAE6EF] text-[11px]">
                                                <span className="text-[#6DB3C3]/70">Δ Time:</span> <span className="text-[#DAE6EF] font-semibold">{timeDelta.toFixed(1)} days</span>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            )}

                            {point.depth && (
                                <div className="flex items-start gap-2 pt-2 border-t border-[#6DB3C3]/20">
                                    <svg className="w-3.5 h-3.5 text-[#6DB3C3] mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 10V3L4 14h7v7l9-11h-7z" />
                                    </svg>
                                    <div className="flex-1 text-[11px] text-[#DAE6EF]">
                                        <span className="text-[#6DB3C3]/70">Depth:</span> <span className="text-[#DAE6EF] font-semibold">{point.depth} m</span>
                                    </div>
                                </div>
                            )}
                        </div>

                        
                        {!pinnedHoverInfo && (
                            <div className="px-3 pb-2 text-[10px] text-[#6DB3C3]/50 italic">
                                Double-click to pin
                            </div>
                        )}
                        {pinnedHoverInfo && (
                            <div className="px-3 pb-3 flex gap-2">
                                <button
                                    onClick={() => {
                                        if (map.current) {
                                            map.current.flyTo({
                                                center: [point.lon, point.lat],
                                                zoom: 8,
                                                duration: 1000
                                            });
                                        }
                                    }}
                                    className="flex-1 px-2 py-1.5 bg-[#046371]/30 hover:bg-[#046371]/50 border border-[#6DB3C3]/50 text-[#6DB3C3] text-[10px] font-bold rounded transition-all flex items-center justify-center gap-1"
                                >
                                    <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                                    </svg>
                                    Center
                                </button>
                            </div>
                        )}
                    </div>
                );
            })()}

            {isRadarMode && (
                <div
                    className="absolute inset-0 z-50 cursor-crosshair"
                    onMouseDown={(e) => {
                        if (!map.current) return;
                        const rect = mapContainer.current.getBoundingClientRect();
                        const x = e.clientX - rect.left;
                        const y = e.clientY - rect.top;
                        const lngLat = map.current.unproject([x, y]);
                        handleDragStart({ coordinate: [lngLat.lng, lngLat.lat] });
                    }}
                    onMouseMove={(e) => {
                        if (!dragStart || !map.current) return;
                        const rect = mapContainer.current.getBoundingClientRect();
                        const x = e.clientX - rect.left;
                        const y = e.clientY - rect.top;
                        const lngLat = map.current.unproject([x, y]);
                        handleDragMove({ coordinate: [lngLat.lng, lngLat.lat] });
                    }}
                    onMouseUp={(e) => {
                        if (!dragStart || !map.current) return;
                        const rect = mapContainer.current.getBoundingClientRect();
                        const x = e.clientX - rect.left;
                        const y = e.clientY - rect.top;
                        const lngLat = map.current.unproject([x, y]);
                        handleDragEnd({ coordinate: [lngLat.lng, lngLat.lat] });
                    }}
                />
            )}

            <div className="absolute top-4 left-14 bg-white/10 backdrop-blur-md p-2 rounded-lg border border-white/20">
                <button
                    onClick={() => {
                        setIsRadarMode(!isRadarMode);
                        setDragStart(null);
                        setDragCurrent(null);
                    }}
                    className={`transition-colors ${isRadarMode ? 'text-cyan-400' : 'text-white hover:text-cyan-400'}`}
                    title="Radar Search"
                >
                    
                    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M12 12m-9 0a9 9 0 1 0 18 0a9 9 0 1 0 -18 0" />
                        <path d="M12 12m-5 0a5 5 0 1 0 10 0a5 5 0 1 0 -10 0" />
                        <path d="M12 3v9" />
                        <path d="M16 10l4 -4" />
                    </svg>
                </button>
            </div>

            {selectedFloat && showTrajectory && selectedFloat.trajectory && selectedFloat.trajectory.length > 1 && (
                <div className="absolute top-4 left-44 bg-white/10 backdrop-blur-md p-2 rounded-lg border border-white/20">
                    <button
                        onClick={() => {
                            setAnimProgress(0);
                            setIsAnimating(true);
                        }}
                        className={`transition-colors ${isAnimating ? 'text-cyan-400 opacity-50 cursor-not-allowed' : 'text-white hover:text-cyan-400'}`}
                        title="Replay Float Animation"
                        disabled={isAnimating}
                    >
                        
                        <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                            <path d="M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8" />
                            <path d="M21 3v5h-5" />
                            <path d="M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16" />
                            <path d="M3 21v-5h5" />
                        </svg>
                    </button>
                </div>
            )}
        </div>
    );
}
