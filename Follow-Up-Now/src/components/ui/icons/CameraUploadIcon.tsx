import * as React from "react"
import Svg, { SvgProps, Path, G, Mask, Defs, Rect, ClipPath } from "react-native-svg"

const CameraUploadIcon = (props: SvgProps) => (
  <Svg
    width={51}
    height={51}
    viewBox="0 0 61 61"
    fill="none"
    {...props}
  >
    <G clipPath="url(#clip0_675_1768)">
      <Mask
        id="mask0_675_1768"
        style={{
          maskType: "luminance",
        }}
        maskUnits="userSpaceOnUse"
        x={0}
        y={-1}
        width={61}
        height={62}
      >
        <Path d="M60.996 -0.00146484H0V60.9946H60.996V-0.00146484Z" fill="white" />
      </Mask>
      <G mask="url(#mask0_675_1768)">
        <Path
          d="M7.03962 46.3814C7.3446 51.6169 10.1657 55.9121 17.1802 55.9121H43.8152C50.8298 55.9121 53.6254 51.6169 53.9558 46.3814L55.2774 25.3886C55.6332 19.899 51.2618 15.248 45.7468 15.248C44.1964 15.248 42.7732 14.3585 42.0616 12.9861L40.2317 9.30092C39.0626 6.98816 36.0128 5.08203 33.4205 5.08203H27.6004C24.9826 5.08203 21.9328 6.98816 20.7637 9.30092L18.9338 12.9861C18.2222 14.3585 16.799 15.248 15.2487 15.248C9.73361 15.248 5.36223 19.899 5.71804 25.3886L6.37883 35.7325"
          stroke="white"
          strokeWidth={3.81225}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <Path
          d="M26.6863 20.3311H34.3108"
          stroke="white"
          strokeWidth={3.81225}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <Path
          d="M30.4979 45.7466C35.0472 45.7466 38.7578 42.036 38.7578 37.4867C38.7578 32.9374 35.0472 29.2268 30.4979 29.2268C25.9486 29.2268 22.238 32.9374 22.238 37.4867C22.238 42.036 25.9486 45.7466 30.4979 45.7466Z"
          stroke="white"
          strokeWidth={3.81225}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </G>
    </G>
    <Defs>
      <ClipPath id="clip0_675_1768">
        <Rect width={60.996} height={60.996} fill="white" />
      </ClipPath>
    </Defs>
  </Svg>
)

export default CameraUploadIcon
