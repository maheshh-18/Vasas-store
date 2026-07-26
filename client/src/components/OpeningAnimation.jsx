import React, { useState, useEffect } from 'react';

const OpeningAnimation = ({ onComplete }) => {
  const [gradientOpacity, setGradientOpacity] = useState(0);
  const [brandRowOpacity, setBrandRowOpacity] = useState(0);
  const [vScale, setVScale] = useState(0.6);
  const [vOpacity, setVOpacity] = useState(0);
  const [textMaxWidth, setTextMaxWidth] = useState(0);
  const [subtitleOpacity, setSubtitleOpacity] = useState(0);
  const [subtitleTranslateY, setSubtitleTranslateY] = useState(6);
  const [linesWidth, setLinesWidth] = useState(0);
  const [overlayOpacity, setOverlayOpacity] = useState(1);

  useEffect(() => {
    // Lock scrolling on viewport mount
    document.body.style.overflow = 'hidden';

    // Step 1 — 0.2s delay: radial gradient background fades in (duration 0.8s)
    const t1 = setTimeout(() => {
      setGradientOpacity(1);
    }, 200);

    // Step 2 — 0.7s delay: entire brand row (V box + text) fades in (duration 0.7s)
    const t2 = setTimeout(() => {
      setBrandRowOpacity(1);
    }, 700);

    // Step 3 — 1.1s delay: letter "V" inside gold box scales in (duration 0.5s)
    const t3 = setTimeout(() => {
      setVScale(1);
      setVOpacity(1);
    }, 1100);

    // Step 4 — 1.7s delay: "ĀSAS" text slides out from behind the V box (duration 0.85s)
    const t4 = setTimeout(() => {
      setTextMaxWidth(260);
    }, 1700);

    // Step 5 — 2.8s delay: subtitle fades in and moves up (duration 0.6s)
    const t5 = setTimeout(() => {
      setSubtitleOpacity(1);
      setSubtitleTranslateY(0);
    }, 2800);

    // Step 6 — 3.3s delay: top and bottom lines expand (duration 0.9s)
    const t6 = setTimeout(() => {
      setLinesWidth(340);
    }, 3300);

    // Step 7 — 5s delay: entire overlay fades out (duration 0.8s) then unmounts
    const t7 = setTimeout(() => {
      setOverlayOpacity(0);
    }, 5000);

    const t8 = setTimeout(() => {
      onComplete();
    }, 5800);

    return () => {
      // Restore scrolling upon unmounting
      document.body.style.overflow = '';
      clearTimeout(t1);
      clearTimeout(t2);
      clearTimeout(t3);
      clearTimeout(t4);
      clearTimeout(t5);
      clearTimeout(t6);
      clearTimeout(t7);
      clearTimeout(t8);
    };
  }, [onComplete]);

  // Premium inline styles to bypass Tailwind entirely for this component as requested
  const styles = {
    overlay: {
      position: 'fixed',
      inset: 0,
      zIndex: 9999,
      backgroundColor: '#0a0a0a',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      userSelect: 'none',
      overflow: 'hidden',
      opacity: overlayOpacity,
      transition: 'opacity 0.8s ease-in-out',
      pointerEvents: overlayOpacity === 0 ? 'none' : 'auto',
    },
    radialGradient: {
      position: 'absolute',
      inset: 0,
      zIndex: 1,
      backgroundImage: 'radial-gradient(circle at center, rgba(201, 168, 76, 0.12) 0%, rgba(10, 10, 10, 0) 65%)',
      opacity: gradientOpacity,
      transition: 'opacity 0.8s ease-in-out',
      pointerEvents: 'none',
    },
    contentContainer: {
      position: 'relative',
      zIndex: 2,
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
    },
    line: {
      height: '1px',
      background: 'linear-gradient(90deg, transparent, #c9a84c, transparent)',
      width: `${linesWidth}px`,
      transition: 'width 0.9s ease',
    },
    brandWrapper: {
      margin: '22px 0',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
    },
    brandRow: {
      display: 'flex',
      alignItems: 'flex-end',
      gap: '0px',
      opacity: brandRowOpacity,
      transition: 'opacity 0.7s ease-in-out',
    },
    vBox: {
      width: '54px',
      height: '54px',
      backgroundColor: '#c9a84c',
      borderRadius: '11px',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      marginBottom: '2px',
      boxShadow: '0 10px 30px rgba(0, 0, 0, 0.5)',
    },
    vLetter: {
      color: '#1a1408',
      fontFamily: 'Georgia, serif',
      fontSize: '30px',
      fontWeight: 'bold',
      lineHeight: '1',
      transform: `scale(${vScale})`,
      opacity: vOpacity,
      transition: 'transform 0.5s ease-out, opacity 0.5s ease-out',
    },
    textClip: {
      overflow: 'hidden',
      whiteSpace: 'nowrap',
      maxWidth: `${textMaxWidth}px`,
      transition: 'max-width 0.85s cubic-bezier(0.4, 0, 0.2, 1)',
    },
    textAsas: {
      fontFamily: 'Georgia, serif',
      fontSize: '54px',
      fontWeight: 'bold',
      letterSpacing: '5px',
      color: '#ffffff',
      lineHeight: '1',
      display: 'inline-block',
      verticalAlign: 'bottom',
    },
    subtitleWrapper: {
      margin: '18px 0',
      display: 'flex',
      justifyContent: 'center',
      alignItems: 'center',
    },
    subtitle: {
      fontFamily: 'Georgia, serif',
      fontStyle: 'italic',
      fontSize: '11px',
      letterSpacing: '4px',
      color: '#c9a84c',
      textAlign: 'center',
      lineHeight: '1.2',
      opacity: subtitleOpacity,
      transform: `translateY(${subtitleTranslateY}px)`,
      transition: 'opacity 0.6s ease-out, transform 0.6s ease-out',
    },
  };

  return (
    <div style={styles.overlay}>
      {/* Step 1: Radial Gradient Background */}
      <div style={styles.radialGradient} />

      {/* Main Content Area */}
      <div style={styles.contentContainer}>
        {/* Step 6: Top Gold Line */}
        <div style={styles.line} />

        {/* Step 2: Brand Row Container */}
        <div style={styles.brandWrapper}>
          <div style={styles.brandRow}>
            {/* Logo V Box */}
            <div style={styles.vBox}>
              {/* Step 3: "V" Letter scaling inside */}
              <span style={styles.vLetter}>V</span>
            </div>

            {/* Step 4: "ĀSAS" Sliding Text */}
            <div style={styles.textClip}>
              <span style={styles.textAsas}>ĀSAS</span>
            </div>
          </div>
        </div>

        {/* Step 5: Subtitle */}
        <div style={styles.subtitleWrapper}>
          <div style={styles.subtitle}>WHERE STYLE MEETS SOUL</div>
        </div>

        {/* Step 6: Bottom Gold Line */}
        <div style={styles.line} />
      </div>
    </div>
  );
};

export default OpeningAnimation;
