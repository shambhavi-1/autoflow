import { motion } from "framer-motion";

export default function OrganicBlob({ size = 300, color = "#D8D8D8", opacity = 0.8, animationDuration = 12, className = "", style = {} }) {
  // Pre-computed beautiful organic SVG blob paths
  const paths = [
    "M45,-54.3C57.7,-47,67.1,-32.6,71.1,-16.8C75.1,-1,73.8,16.2,66.4,30.3C59,44.4,45.6,55.5,30.3,62.8C15,70.1,-2.1,73.6,-18.2,69.7C-34.3,65.8,-49.4,54.6,-59.1,40C-68.8,25.4,-73,7.5,-71.4,-9.7C-69.8,-26.9,-62.3,-43.3,-49.6,-50.7C-36.9,-58.1,-18.4,-56.4,-0.6,-55.6C17.3,-54.9,34.6,-55,45,-54.3Z",
    "M41.5,-45.5C53.7,-38.5,63.6,-24.8,66.9,-9.2C70.2,6.3,66.9,23.8,57.7,36.5C48.5,49.2,33.3,57,17.4,61.9C1.5,66.7,-15.1,68.6,-29.4,63.6C-43.6,58.6,-55.5,46.8,-63.3,32.3C-71.1,17.8,-74.8,0.7,-71.9,-14.8C-68.9,-30.3,-59.3,-44.2,-46.1,-51C-32.9,-57.8,-16.4,-57.5,-0.3,-57.1C15.8,-56.8,31.7,-56.4,41.5,-45.5Z"
  ];

  return (
    <div className={`organic-blob-container ${className}`} style={{ width: size, height: size, position: "relative", ...style }}>
      <svg viewBox="-100 -100 200 200" width="100%" height="100%" style={{ overflow: "visible" }}>
        <motion.path
          d={paths[0]}
          fill={color}
          opacity={opacity}
          animate={{
            d: [paths[0], paths[1], paths[0]],
            y: [-8, 8, -8],
            rotate: [0, 4, 0]
          }}
          transition={{
            duration: animationDuration,
            ease: "easeInOut",
            repeat: Infinity,
          }}
        />
      </svg>
    </div>
  );
}
