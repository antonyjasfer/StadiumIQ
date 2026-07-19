/* eslint-disable @typescript-eslint/no-namespace */
// Augment google.maps.visualization types to match runtime API
// The @types/google.maps marks HeatmapLayer as deprecated with a bare constructor,
// but the runtime API still fully supports it with options and setMap().

declare namespace google.maps.visualization {
  interface HeatmapLayerOptions {
    data?: google.maps.MVCArray<google.maps.LatLng | google.maps.visualization.WeightedLocation> | Array<google.maps.LatLng | google.maps.visualization.WeightedLocation>;
    dissipating?: boolean;
    gradient?: string[];
    map?: google.maps.Map;
    maxIntensity?: number;
    opacity?: number;
    radius?: number;
  }

  interface WeightedLocation {
    location: google.maps.LatLng;
    weight: number;
  }
}

declare namespace google.maps.visualization {
  // Re-declare to add constructor overload and setMap
  interface HeatmapLayer {
    setMap(map: google.maps.Map | null): void;
    setData(data: google.maps.MVCArray<google.maps.LatLng | google.maps.visualization.WeightedLocation> | Array<google.maps.LatLng | google.maps.visualization.WeightedLocation>): void;
    getData(): google.maps.MVCArray<google.maps.LatLng | google.maps.visualization.WeightedLocation>;
    set(key: string, value: any): void;
    setOptions(options: HeatmapLayerOptions): void;
  }
}
