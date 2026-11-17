'use client';

import React, { useState } from 'react';
import { motion, useMotionValue, useSpring, useTransform } from 'framer-motion';
import { Sparkles } from 'lucide-react';

export const Animated404: React.FC = () => {
  const [isSpinning, setIsSpinning] = useState(false);

  // Mouse tilt tracking for 3D depth
  const mouseX = useMotionValue(0.5);
  const mouseY = useMotionValue(0.5);

  const springConfig = { damping: 25, stiffness: 120 };
  const rotateX = useSpring(useTransform(mouseY, [0, 1], [7, -7]), springConfig);
  const rotateY = useSpring(useTransform(mouseX, [0, 1], [-8, 8]), springConfig);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width;
    const y = (e.clientY - rect.top) / rect.height;
    mouseX.set(x);
    mouseY.set(y);
  };

  const handleMouseLeave = () => {
    mouseX.set(0.5);
    mouseY.set(0.5);
  };

  const triggerFullSpin = () => {
    if (isSpinning) return;
    setIsSpinning(true);
    setTimeout(() => {
      setIsSpinning(false);
    }, 1200);
  };

  return (
    <div
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      onClick={triggerFullSpin}
      className="relative w-full max-w-[824px] mx-auto py-2 flex flex-col items-center justify-center select-none cursor-pointer group"
      title="Click to spin the 404 numbers!"
    >
      {/* Ambient background glow halo */}
      <div className="absolute inset-0 bg-[#0066FF]/10 dark:bg-[#0582ff]/15 rounded-full blur-3xl pointer-events-none transition-opacity duration-500 group-hover:opacity-100 opacity-60" />

      {/* Floating Sparkles around the 404 numbers */}
      <motion.div
        className="absolute top-2 left-8 sm:left-12 text-[#0066FF] dark:text-[#449df6] pointer-events-none opacity-80"
        animate={{
          y: [-4, 6, -4],
          scale: [0.85, 1.15, 0.85],
          opacity: [0.4, 0.9, 0.4],
        }}
        transition={{ duration: 3.5, repeat: Infinity, ease: 'easeInOut' }}
      >
        <Sparkles className="w-5 h-5 fill-current" />
      </motion.div>

      <motion.div
        className="absolute top-6 right-8 sm:right-14 text-[#0066FF] dark:text-[#449df6] pointer-events-none opacity-80"
        animate={{
          y: [6, -6, 6],
          scale: [1.1, 0.9, 1.1],
          opacity: [0.5, 1, 0.5],
        }}
        transition={{ duration: 4.2, repeat: Infinity, ease: 'easeInOut', delay: 0.8 }}
      >
        <Sparkles className="w-6 h-6 fill-current" />
      </motion.div>

      <motion.div
        className="absolute bottom-6 left-1/4 text-[#0066FF]/70 dark:text-[#449df6]/70 pointer-events-none"
        animate={{
          y: [-5, 5, -5],
          opacity: [0.3, 0.8, 0.3],
        }}
        transition={{ duration: 3.8, repeat: Infinity, ease: 'easeInOut', delay: 1.5 }}
      >
        <Sparkles className="w-4 h-4 fill-current" />
      </motion.div>

      {/* 3D Perspective Tilt Card */}
      <motion.div
        style={{
          perspective: 1200,
          rotateX,
          rotateY,
          transformStyle: 'preserve-3d',
        }}
        className="w-full flex items-center justify-center"
      >
        {/* Floating Levitation Wrapper */}
        <motion.div
          animate={{
            y: [-5, 6, -5],
          }}
          transition={{
            duration: 4.5,
            repeat: Infinity,
            ease: 'easeInOut',
          }}
          className="w-full max-w-[760px] h-auto flex items-center justify-center"
        >
          <svg
            width="824"
            height="306"
            viewBox="0 0 824 306"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            className="w-full h-auto object-contain overflow-visible drop-shadow-[0_12px_32px_rgba(0,102,255,0.12)] dark:drop-shadow-[0_16px_40px_rgba(5,130,255,0.25)]"
          >
            <defs>
               <radialGradient id="paint0_radial_104_545" cx="0" cy="0" r="1" gradientUnits="userSpaceOnUse" gradientTransform="translate(154.184 141.182) scale(45.3304 45.3303)"> <stop offset="0.0017" stopColor="#9A9DA0"/> <stop offset="1" stopColor="#DBDBDB"/> </radialGradient> <linearGradient id="paint1_linear_104_545" x1="200.436" y1="263.215" x2="243.96" y2="274.877" gradientUnits="userSpaceOnUse"> <stop stopColor="#DBDBDB"/> <stop offset="0.9983" stopColor="#9A9DA0"/> </linearGradient> <radialGradient id="paint2_radial_104_545" cx="0" cy="0" r="1" gradientUnits="userSpaceOnUse" gradientTransform="translate(165.423 141.651) scale(95.6471 95.6471)"> <stop offset="0.0017" stopColor="#9A9DA0"/> <stop offset="1" stopColor="#DBDBDB"/> </radialGradient> <linearGradient id="paint3_linear_104_545" x1="222.272" y1="229.432" x2="263.912" y2="240.589" gradientUnits="userSpaceOnUse"> <stop stopColor="#DBDBDB"/> <stop offset="0.9983" stopColor="#9A9DA0"/> </linearGradient> <linearGradient id="paint4_linear_104_545" x1="117.265" y1="95.2858" x2="250.629" y2="281.097" gradientUnits="userSpaceOnUse"> <stop stopColor="white"/> <stop offset="0.9967" stopColor="#919398"/> </linearGradient> <linearGradient id="paint5_linear_104_545" x1="189.141" y1="120.799" x2="256.033" y2="138.723" gradientUnits="userSpaceOnUse"> <stop stopColor="#DBDBDB"/> <stop offset="0.9983" stopColor="#9A9DA0"/> </linearGradient> <radialGradient id="paint6_radial_104_545" cx="0" cy="0" r="1" gradientUnits="userSpaceOnUse" gradientTransform="translate(408.087 190.279) scale(70.2431 177.336)"> <stop offset="0.0017" stopColor="#9A9DA0"/> <stop offset="1" stopColor="#DBDBDB"/> </radialGradient> <linearGradient id="paint7_linear_104_545" x1="441.111" y1="7.59672" x2="313.779" y2="274.439" gradientUnits="userSpaceOnUse"> <stop stopColor="#9A9DA0"/> <stop offset="0.0224" stopColor="#AEB1B3"/> <stop offset="0.0614" stopColor="#CCCDCF"/> <stop offset="0.103" stopColor="#E2E3E4"/> <stop offset="0.1478" stopColor="#F2F3F3"/> <stop offset="0.198" stopColor="#FCFCFC"/> <stop offset="0.2651" stopColor="white"/> <stop offset="0.2805" stopColor="#FAFAFA"/> <stop offset="0.398" stopColor="#DBDBDB"/> <stop offset="0.5661" stopColor="#CECFD0"/> <stop offset="0.7243" stopColor="#C9CACB"/> <stop offset="0.7312" stopColor="#C5C6C7"/> <stop offset="0.7737" stopColor="#B2B4B6"/> <stop offset="0.823" stopColor="#A4A7A9"/> <stop offset="0.885" stopColor="#9C9FA2"/> <stop offset="1" stopColor="#9A9DA0"/> </linearGradient> <linearGradient id="paint8_linear_104_545" x1="381.445" y1="84.0511" x2="500.574" y2="251.506" gradientUnits="userSpaceOnUse"> <stop stopColor="white"/> <stop offset="0.9967" stopColor="#919398"/> </linearGradient> <radialGradient id="paint9_radial_104_545" cx="0" cy="0" r="1" gradientUnits="userSpaceOnUse" gradientTransform="translate(644.098 141.187) scale(45.33 45.33)"> <stop offset="0.0017" stopColor="#9A9DA0"/> <stop offset="1" stopColor="#DBDBDB"/> </radialGradient> <linearGradient id="paint10_linear_104_545" x1="690.337" y1="263.219" x2="733.861" y2="274.881" gradientUnits="userSpaceOnUse"> <stop stopColor="#DBDBDB"/> <stop offset="0.9983" stopColor="#9A9DA0"/> </linearGradient> <radialGradient id="paint11_radial_104_545" cx="0" cy="0" r="1" gradientUnits="userSpaceOnUse" gradientTransform="translate(655.336 141.655) scale(95.6471 95.6471)"> <stop offset="0.0017" stopColor="#9A9DA0"/> <stop offset="1" stopColor="#DBDBDB"/> </radialGradient> <linearGradient id="paint12_linear_104_545" x1="712.179" y1="229.436" x2="753.819" y2="240.593" gradientUnits="userSpaceOnUse"> <stop stopColor="#DBDBDB"/> <stop offset="0.9983" stopColor="#9A9DA0"/> </linearGradient> <linearGradient id="paint13_linear_104_545" x1="607.172" y1="95.29" x2="740.536" y2="281.101" gradientUnits="userSpaceOnUse"> <stop stopColor="white"/> <stop offset="0.9967" stopColor="#919398"/> </linearGradient> <linearGradient id="paint14_linear_104_545" x1="679.054" y1="120.804" x2="745.946" y2="138.727" gradientUnits="userSpaceOnUse"> <stop stopColor="#DBDBDB"/> <stop offset="0.9983" stopColor="#9A9DA0"/> </linearGradient> 
            </defs>

            {/* 1. Shadows layer */}
            <g opacity="0.15">
              <path d="M122.835 167.383L79.8574 184.851L94.6535 193.393L137.635 175.925L154.424 169.099V154.541L122.835 167.383Z" fill="#272525"/>
              <path d="M624.871 158.72C619.91 161.214 614.886 163.535 609.808 165.692C595.186 171.896 580.117 176.671 564.791 180.033L564.951 182.076L579.317 190.37C594.632 186.287 609.655 180.832 624.214 174.006C626.459 172.955 628.701 171.889 630.926 170.769L644.745 163.823V148.728L624.871 158.72Z" fill="#272525"/>
              <path d="M456.36 180.179C450.759 178.967 445.177 177.574 439.63 175.979L408.46 167.017L408.436 167.01L408.475 181.053L408.5 181.06L435.903 188.938C442.31 190.778 448.755 192.37 455.229 193.724C468.491 196.503 481.865 198.254 495.251 199.011C496.693 194.69 497.944 190.249 499.035 185.708C484.761 185.072 470.491 183.234 456.36 180.179Z" fill="#272525"/>
            </g>

            {/* 2. Left Number "4" with Periodic Spin/Wobble & 360 Spin on Click */}
            <motion.g
              id="left-num-4"
              style={{ transformOrigin: '167px 162px' }}
              animate={
                isSpinning
                  ? {
                      rotate: [0, -360],
                      scale: [1, 1.15, 0.95, 1],
                      transition: { duration: 1.2, ease: [0.34, 1.56, 0.64, 1] },
                    }
                  : {
                      rotate: [0, -12, 10, -5, 0],
                      scale: [1, 1.05, 0.98, 1],
                      y: [0, -14, 2, 0],
                      transition: {
                        duration: 3.2,
                        repeat: Infinity,
                        repeatDelay: 2.5,
                        ease: 'easeInOut',
                      },
                    }
              }
              whileHover={{ scale: 1.04 }}
            >
              <path d="M114.996 162.856L154.602 139.841L194.438 162.842L154.833 185.857L114.996 162.856Z" fill="url(#paint0_radial_104_545)"/>
              <path d="M202.465 255.637L242.07 232.622L241.928 282.454L202.326 305.469L202.465 255.637Z" fill="url(#paint1_linear_104_545)"/>
              <path d="M154.197 112.001L150.501 116.56L114.996 162.856L154.602 139.841L190.107 93.5446L193.799 88.9857L154.197 112.001Z" fill="url(#paint2_radial_104_545)"/>
              <path d="M202.58 213.42L242.186 190.405L262.951 202.394L223.346 225.413L202.58 213.42Z" fill="#DCDCDC"/>
              <path d="M223.349 225.413L262.955 202.394L262.834 244.611L223.229 267.626L223.349 225.413Z" fill="url(#paint3_linear_104_545)"/>
              <path d="M155.24 42.0461L194.846 19.0275L242.592 46.1004L202.986 69.1154L155.24 42.0461Z" fill="#DBDBDB"/>
              <path d="M202.583 213.42L202.992 69.1154L155.246 42.0461L72.3105 146.93L75.0431 182.069L154.72 228.071L154.577 277.903L202.324 305.469L202.466 255.637L223.232 267.626L223.352 225.413L202.583 213.42ZM154.837 185.857L115 162.856L150.505 116.56L154.197 112.001L155.043 112.818L154.837 185.857Z" fill="url(#paint4_linear_104_545)"/>
              <path d="M202.989 69.1154L242.594 46.1004L242.186 190.405L202.58 213.42L202.989 69.1154Z" fill="url(#paint5_linear_104_545)"/>
            </motion.g>

            {/* 3. Center Number "0" with Periodic Pulse/Stretch */}
            <motion.g
              id="center-num-0"
              style={{ transformOrigin: '412px 145px' }}
              animate={
                isSpinning
                  ? {
                      scaleY: [1, 1.35, 0.85, 1],
                      scaleX: [1, 0.8, 1.2, 1],
                      y: [0, -25, 4, 0],
                      transition: { duration: 1.2, ease: [0.34, 1.56, 0.64, 1] },
                    }
                  : {
                      scaleY: [1, 1.12, 0.94, 1],
                      scaleX: [1, 0.95, 1.04, 1],
                      y: [0, -10, 2, 0],
                      transition: {
                        duration: 3.2,
                        repeat: Infinity,
                        repeatDelay: 2.5,
                        delay: 0.25,
                        ease: 'easeInOut',
                      },
                    }
              }
              whileHover={{ scale: 1.04 }}
            >
              <path d="M454.941 195.732C455.023 195.177 455.111 194.63 455.19 194.065C455.218 193.852 455.254 193.653 455.282 193.44C455.389 192.622 455.467 191.748 455.559 190.903C455.644 190.128 455.74 189.368 455.815 188.572C455.922 187.445 456 186.269 456.081 185.104C456.138 184.322 456.206 183.565 456.248 182.765C456.327 181.426 456.373 180.026 456.423 178.633C456.447 177.951 456.487 177.297 456.504 176.6C456.558 174.479 456.586 172.301 456.579 170.059L456.419 113.248C456.369 95.1756 454.266 83.3749 450.094 77.8708C449.035 76.4743 447.863 75.4012 446.569 74.6515L406.964 51.6365C408.257 52.3862 409.43 53.4593 410.489 54.8558C414.66 60.3599 416.76 72.1606 416.813 90.2328L416.973 147.044C416.98 149.286 416.952 151.461 416.899 153.578C416.881 154.282 416.842 154.943 416.817 155.632C416.767 157.021 416.721 158.418 416.643 159.75C416.597 160.539 416.529 161.285 416.476 162.057C416.391 163.236 416.312 164.423 416.206 165.557C416.131 166.353 416.035 167.109 415.95 167.88C415.833 168.946 415.719 170.016 415.58 171.039C415.502 171.612 415.413 172.159 415.332 172.717C415.168 173.8 415.001 174.866 414.813 175.9C414.71 176.483 414.596 177.052 414.486 177.62C414.315 178.487 414.127 179.329 413.939 180.161C413.747 180.996 413.548 181.817 413.338 182.616C413.114 183.473 412.883 184.318 412.638 185.132C412.521 185.526 412.404 185.928 412.279 186.312C411.878 187.555 411.462 188.763 411.011 189.904C410.542 191.091 410.041 192.232 409.518 193.34C409.465 193.454 409.415 193.571 409.362 193.685C408.854 194.747 408.317 195.771 407.763 196.762C407.689 196.897 407.614 197.032 407.539 197.164C406.992 198.119 406.42 199.04 405.827 199.928C405.734 200.067 405.642 200.209 405.546 200.344C404.956 201.207 404.341 202.039 403.705 202.835C403.563 203.016 403.417 203.186 403.272 203.364C402.778 203.961 402.27 204.533 401.751 205.091C401.481 205.386 401.211 205.681 400.93 205.965C400.628 206.271 400.312 206.551 400.003 206.846C399.232 207.578 398.436 208.271 397.615 208.925C397.302 209.174 396.993 209.426 396.67 209.664C395.565 210.485 394.431 211.263 393.237 211.953C392.548 212.351 391.876 212.702 391.215 213.026C391.006 213.129 390.803 213.214 390.593 213.31C390.185 213.498 389.78 213.672 389.382 213.832C388.771 214.077 388.174 214.276 387.591 214.451C387.42 214.5 387.243 214.571 387.072 214.618C386.848 214.678 386.635 214.71 386.415 214.76C386.017 214.849 385.619 214.937 385.235 214.991C385.079 215.012 384.926 215.023 384.769 215.037C384.357 215.079 383.952 215.104 383.554 215.108C383.412 215.108 383.27 215.108 383.131 215.104C382.63 215.087 382.14 215.048 381.664 214.962C381.621 214.955 381.582 214.941 381.539 214.934C381.095 214.849 380.669 214.728 380.25 214.582C380.143 214.547 380.04 214.511 379.937 214.472C379.479 214.294 379.027 214.092 378.594 213.839L418.199 236.854C418.235 236.876 418.27 236.897 418.306 236.915C418.626 237.096 418.953 237.256 419.287 237.394C419.368 237.43 419.454 237.451 419.539 237.483C419.642 237.522 419.749 237.558 419.855 237.593C419.997 237.643 420.139 237.704 420.285 237.746C420.566 237.828 420.857 237.888 421.145 237.945C421.188 237.952 421.227 237.967 421.269 237.974C421.284 237.977 421.298 237.981 421.312 237.984C421.671 238.048 422.037 238.091 422.414 238.112C422.517 238.119 422.63 238.112 422.733 238.116C422.872 238.119 423.014 238.119 423.156 238.119C423.316 238.119 423.469 238.13 423.629 238.123C423.87 238.112 424.123 238.073 424.371 238.048C424.528 238.031 424.677 238.023 424.837 238.002C424.901 237.991 424.961 237.991 425.029 237.984C425.349 237.935 425.686 237.846 426.017 237.775C426.237 237.725 426.45 237.693 426.674 237.636C426.71 237.625 426.742 237.622 426.777 237.615C426.912 237.579 427.058 237.512 427.193 237.473C427.779 237.299 428.372 237.1 428.984 236.854C429.083 236.815 429.179 236.794 429.279 236.751C429.581 236.627 429.89 236.471 430.199 236.332C430.405 236.236 430.608 236.151 430.817 236.051C431.478 235.728 432.15 235.376 432.843 234.978C434.037 234.289 435.17 233.511 436.275 232.69C436.595 232.452 436.904 232.2 437.217 231.951C438.041 231.297 438.837 230.6 439.608 229.872C439.789 229.701 439.992 229.559 440.17 229.385C440.294 229.261 440.411 229.122 440.536 228.994C440.816 228.71 441.086 228.412 441.36 228.117C441.634 227.822 441.918 227.545 442.184 227.239C442.422 226.965 442.646 226.674 442.881 226.393C443.027 226.216 443.172 226.042 443.314 225.864C443.417 225.736 443.528 225.612 443.627 225.48C444.043 224.944 444.451 224.393 444.849 223.824C444.952 223.679 445.052 223.522 445.151 223.373C445.247 223.234 445.34 223.092 445.432 222.95C445.599 222.701 445.77 222.46 445.933 222.204C446.278 221.664 446.619 221.11 446.946 220.545C447.013 220.427 447.077 220.306 447.145 220.189C447.219 220.058 447.294 219.923 447.369 219.788C447.553 219.457 447.742 219.134 447.923 218.796C448.253 218.174 448.577 217.538 448.889 216.888C448.918 216.831 448.943 216.771 448.971 216.71C449.028 216.593 449.078 216.476 449.131 216.359C449.376 215.833 449.625 215.307 449.86 214.763C450.119 214.163 450.375 213.548 450.62 212.926C450.687 212.759 450.751 212.589 450.819 212.418C451.121 211.629 451.412 210.819 451.69 209.984C451.761 209.778 451.817 209.551 451.885 209.337C452.009 208.95 452.127 208.548 452.244 208.154C452.386 207.678 452.539 207.223 452.677 206.733C452.773 206.384 452.852 205.997 452.944 205.642C453.154 204.842 453.352 204.018 453.544 203.183C453.637 202.774 453.747 202.401 453.836 201.982C453.928 201.552 454.003 201.086 454.092 200.646C454.205 200.077 454.315 199.509 454.418 198.926C454.61 197.885 454.781 196.815 454.941 195.732Z" fill="url(#paint6_radial_104_545)"/>
              <path d="M439.134 30.3662C452.345 23.8849 468.829 19.3259 482.471 27.257L482.456 27.2463L482.471 27.2534C474.518 22.6341 466.569 18.0112 458.617 13.3918C450.11 8.44913 440.868 1.43132 430.865 0.25516C421.293 -0.871249 411.681 1.87191 403.004 5.72728C393.036 10.1547 383.688 16.1066 375.216 22.9539C358.011 36.8652 344.675 55.069 335.575 75.1702C326.834 94.472 322.584 115.625 321.49 136.718C320.946 147.204 321.195 157.736 321.227 168.232C321.255 178.302 321.28 188.373 321.312 198.443C321.369 214.763 322.357 232.725 330.146 247.465C333.145 253.136 337.302 257.94 342.838 261.234C345.621 262.893 348.442 264.492 351.242 266.12C360.957 271.766 370.672 277.412 380.387 283.058C381.065 283.453 381.744 283.847 382.419 284.242C366.486 274.982 362.808 253.502 361.486 236.762C360.495 224.187 360.886 211.441 360.85 198.837C360.818 187.061 360.488 175.239 360.932 163.467C361.909 137.698 367.456 112.452 379.417 89.4938C392.56 64.2721 413.529 42.9201 439.134 30.3662Z" fill="url(#paint7_linear_104_545)"/>
              <path d="M504.024 89.4938C503.935 57.6843 497.393 37.345 484.402 28.4758C471.397 19.6173 453.939 21.5041 431.994 34.1718C409.953 46.8999 392.552 65.1036 379.785 88.7937C367.032 112.477 360.682 140.271 360.774 172.198L360.917 221.884C361.005 253.807 367.533 274.189 380.481 283.016C393.43 291.86 410.93 289.913 432.961 277.195C454.817 264.578 472.157 246.406 485.028 222.655C497.884 198.93 504.258 171.103 504.17 139.177L504.024 89.4938ZM450.614 212.923C446.573 223.117 440.657 230.465 432.836 234.978C424.827 239.601 418.79 239.157 414.721 233.646C410.653 228.149 408.592 216.192 408.538 197.789L408.379 140.978C408.329 122.906 410.287 108.76 414.266 98.5477C418.246 88.3354 424.191 80.9587 432.115 76.3855C439.922 71.8763 445.916 72.3631 450.088 77.8672C454.256 83.3714 456.359 95.172 456.413 113.244L456.572 170.055C456.626 188.461 454.639 202.757 450.614 212.923Z" fill="url(#paint8_linear_104_545)"/>
            </motion.g>

            {/* 4. Right Number "4" with Periodic Spin/Wobble & 360 Spin on Click */}
            <motion.g
              id="right-num-4"
              style={{ transformOrigin: '657px 162px' }}
              animate={
                isSpinning
                  ? {
                      rotate: [0, 360],
                      scale: [1, 1.15, 0.95, 1],
                      transition: { duration: 1.2, ease: [0.34, 1.56, 0.64, 1], delay: 0.08 },
                    }
                  : {
                      rotate: [0, 12, -10, 5, 0],
                      scale: [1, 1.05, 0.98, 1],
                      y: [0, -14, 2, 0],
                      transition: {
                        duration: 3.2,
                        repeat: Infinity,
                        repeatDelay: 2.5,
                        delay: 0.5,
                        ease: 'easeInOut',
                      },
                    }
              }
              whileHover={{ scale: 1.04 }}
            >
              <path d="M604.91 162.86L644.512 139.845L684.352 162.845L644.747 185.86L604.91 162.86Z" fill="url(#paint9_radial_104_545)"/>
              <path d="M692.367 255.641L731.972 232.626L731.83 282.458L692.225 305.473L692.367 255.641Z" fill="url(#paint10_linear_104_545)"/>
              <path d="M644.107 112.008L640.415 116.563L604.91 162.86L644.512 139.845L680.021 93.5482L683.713 88.9927L644.107 112.008Z" fill="url(#paint11_radial_104_545)"/>
              <path d="M692.494 213.427L732.096 190.409L752.862 202.401L713.26 225.416L692.494 213.427Z" fill="#DCDCDC"/>
              <path d="M713.258 225.416L752.86 202.401L752.742 244.615L713.137 267.63L713.258 225.416Z" fill="url(#paint12_linear_104_545)"/>
              <path d="M645.154 42.0495L684.756 19.0346L732.506 46.1039L692.9 69.1189L645.154 42.0495Z" fill="#DBDBDB"/>
              <path d="M692.491 213.427L692.9 69.1225L645.154 42.0531L562.219 146.937L564.951 182.076L644.628 228.078L644.486 277.91L692.232 305.477L692.374 255.644L713.14 267.633L713.261 225.42L692.491 213.427ZM644.745 185.86L604.909 162.86L640.414 116.563L644.105 112.004L644.951 112.821L644.745 185.86Z" fill="url(#paint13_linear_104_545)"/>
              <path d="M692.903 69.119L732.508 46.104L732.096 190.409L692.494 213.427L692.903 69.119Z" fill="url(#paint14_linear_104_545)"/>
            </motion.g>

            {/* 5. Electric Blue Ribbon with Gentle Wave Pulse */}
            <motion.g
              id="blue-ribbon"
              animate={{
                y: [0, -3, 3, 0],
                opacity: [0.95, 1, 0.92, 0.95],
              }}
              transition={{
                duration: 4.8,
                repeat: Infinity,
                ease: 'easeInOut',
              }}
            >
              <path d="M321.728 133.306C295.686 126.839 268.83 124.334 242.18 125.78V139.297C268.663 137.784 295.366 140.388 321.188 147.111C321.231 143.643 321.305 140.179 321.487 136.721C321.544 135.584 321.65 134.447 321.728 133.306Z" fill="#0258B8"/>
              <path d="M4.20655 206.608C0.756252 208.012 -0.903127 211.946 0.496889 215.396C1.56289 218.015 4.08222 219.603 6.74723 219.603C7.59292 219.603 8.45279 219.443 9.28427 219.105L154.424 160.109V145.551L4.20655 206.608Z" fill="#0258B8"/>
              <path d="M624.877 149.726C567.327 178.654 501.533 184.777 439.63 166.985L408.436 158.016L408.475 172.059L435.903 179.944C501.078 198.684 570.344 192.231 630.932 161.776L644.75 154.833V139.738L624.877 149.726Z" fill="#0258B8"/>
              <path d="M822.499 57.9542C820.825 54.6247 816.767 53.2887 813.445 54.9552L732.5 95.6339V110.728L819.496 67.0046C822.829 65.3346 824.173 61.2802 822.499 57.9542Z" fill="#0258B8"/>
            </motion.g>
          </svg>
        </motion.div>
      </motion.div>

      {/* Playful hint badge */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: [0.4, 0.85, 0.4] }}
        transition={{ duration: 3, repeat: Infinity }}
        className="mt-3.5 px-3 py-1 rounded-full bg-[#0066FF]/10 dark:bg-[#0582ff]/15 border border-[#0066FF]/20 text-[11px] uppercase tracking-wider text-[#0066FF] dark:text-[#449df6] font-medium flex items-center gap-1.5"
      >
        <span className="w-1.5 h-1.5 rounded-full bg-[#0066FF] dark:bg-[#449df6] animate-ping" />
        <span>Click the 404 to spin!</span>
      </motion.div>
    </div>
  );
};
