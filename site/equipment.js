export const cameras=[
  {
    "id": "sony-a7iv",
    "name": "Sony α7 IV",
    "mount": "E",
    "width": 35.9,
    "height": 23.9,
    "source": "https://helpguide.sony.net/ilc/2110/v1/en/contents/TP1000660153.html"
  },
  {
    "id": "nikon-z6ii",
    "name": "Nikon Z 6II",
    "mount": "Z",
    "width": 35.9,
    "height": 23.9,
    "source": "https://imaging.nikon.com/imaging/lineup/mirrorless/z_6_2/"
  },
  {
    "id": "canon-r6ii",
    "name": "Canon EOS R6 Mark II (nominal full frame)",
    "mount": "RF",
    "width": 36,
    "height": 24,
    "nominal": true,
    "source": "https://www.usa.canon.com/support/p/eos-r6-mark-ii"
  },
  {
    "id": "fuji-xt5",
    "name": "Fujifilm X-T5",
    "mount": "X",
    "width": 23.5,
    "height": 15.7,
    "source": "https://www.fujifilm-x.com/global/products/cameras/x-t5/specifications/"
  }
];
export const lenses=[
  {
    "id": "sony-85",
    "name": "Sony FE 85mm F1.8",
    "mount": "E",
    "focal": 85,
    "wide": 1.8,
    "narrow": 22,
    "minFocus": 0.8,
    "coverage": "full",
    "source": "https://www.sony.com/electronics/support/e-mount-lenses-full-frame-lenses/sel85f18/specifications"
  },
  {
    "id": "nikon-50",
    "name": "NIKKOR Z 50mm f/1.8 S",
    "mount": "Z",
    "focal": 50,
    "wide": 1.8,
    "narrow": 16,
    "minFocus": 0.4,
    "coverage": "full",
    "source": "https://www.nikon.co.in/nikkor-z-50mm-f-1-8-s"
  },
  {
    "id": "canon-50",
    "name": "Canon RF50mm F1.8 STM",
    "mount": "RF",
    "focal": 50,
    "wide": 1.8,
    "narrow": 22,
    "minFocus": 0.3,
    "coverage": "full",
    "source": "https://www.usa.canon.com/support/p/rf50mm-f1-8-stm"
  },
  {
    "id": "fuji-35",
    "name": "Fujinon XF35mmF2 R WR",
    "mount": "X",
    "focal": 35,
    "wide": 2,
    "narrow": 16,
    "minFocus": 0.35,
    "coverage": "aps",
    "source": "https://www.fujifilm-x.com/en-gb/products/lenses/xf35mmf2-r-wr/specifications/"
  }
];
export function sensorProfile(width,height){
 if(!Number.isFinite(width)||!Number.isFinite(height)||width<5||width>60||height<3||height>45||height>width)throw new RangeError("Sensor must be 5–60 mm wide, 3–45 mm high, landscape orientation");
 const diagonal=Math.hypot(width,height),crop=Math.hypot(36,24)/diagonal;
 return {sensorWidth:width,sensorHeight:height,crop,horizontalCrop:36/width,coc:.03/crop};
}

export function compatibility(camera,lens){
 if(!camera.mount||!lens.mount||camera.mount==="custom"||lens.mount==="custom")return {ok:true,message:"Custom optical model; mechanical fit not verified."};
 if(camera.mount!==lens.mount)return {ok:false,message:"Different native mounts; adapters are not modeled."};
 if(lens.coverage==="aps"&&Math.hypot(camera.width,camera.height)>29)return {ok:false,message:"Lens image circle does not cover this sensor in the model."};
 return {ok:true,message:"Matching native mount and nominal sensor coverage; electronic compatibility is not evaluated."};
}

export function equipmentSettings(camera,lens,aperture,distance){
 const sensor=sensorProfile(camera.width,camera.height),match=compatibility(camera,lens);
 if(!match.ok)throw new RangeError(match.message);
 if(!Number.isFinite(lens.focal)||lens.focal<16||lens.focal>200||!Number.isFinite(lens.wide)||!Number.isFinite(lens.narrow)||lens.wide<1.4||lens.narrow>22||lens.wide>lens.narrow||!Number.isFinite(lens.minFocus)||lens.minFocus<=lens.focal/1000||lens.minFocus>30)throw new RangeError("Lens values outside simulator bounds");
 if(!Number.isFinite(aperture)||aperture<lens.wide||aperture>lens.narrow)throw new RangeError("Aperture outside selected lens range");
 if(!Number.isFinite(distance)||distance<Math.max(.5,lens.minFocus)||distance>30||distance*1000<=lens.focal)throw new RangeError("Focus distance outside lens or simulator range");
 return {...sensor,focal:lens.focal,aperture,distance,equivalentFocal:lens.focal*sensor.crop,equivalentAperture:aperture*sensor.crop,horizontalEquivalent:lens.focal*sensor.horizontalCrop};
}
