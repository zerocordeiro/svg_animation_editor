function injectStyleSheet(sheetLabel = 'animations') {
    const svgView = document.getElementById('svgView');
    const svgRoot = svgView?.querySelector('svg');
    if (!svgRoot) return null;

    // Check if animation sheet already exists
    let styleEl = svgRoot.querySelector(`style[data-sheet="${sheetLabel}"]`);
    if (!styleEl) {
        styleEl = document.createElement('style');
        styleEl.setAttribute('data-sheet', sheetLabel);
        styleEl.type = 'text/css';
        svgRoot.prepend(styleEl);
    }
    
    return styleEl;
}

function generateKeyframeCSS(elementId, keyframesData) {
    if (!keyframesData || keyframesData.length === 0) return '';
    const keyframeSteps = keyframesData
        .map(kf => {
            const styleStr = Object.entries(kf.styles)
                .map(([prop, val]) => `${prop}: ${val}`)
                .join('; ');
            return `${kf.frame}% { ${styleStr} }`;
        })
        .join('\n');

    return `@keyframes ${elementId}_anim {
    ${keyframeSteps}
    }`;
}

function syncKeyframeStylesToDOM(keyframes, setSvgStyles) {
    const svgView = document.getElementById('svgView');
    if (!svgView) return;

    // Inject or get the animations stylesheet
    const animStyleEl = injectStyleSheet('animations');
    if (!animStyleEl) return;

    // Generate all keyframe rules from state
    let animationCSS = '';
    Object.entries(keyframes).forEach(([elementId, keyframesData]) => {
        animationCSS += generateKeyframeCSS(elementId, keyframesData) + '\n';
    });

    animStyleEl.innerHTML = animationCSS;

    // Update svgStyles to include these new rules
    const sheetIdx = Array.from(svgView.querySelectorAll('style')).indexOf(animStyleEl);
    const animRules = Object.entries(keyframes)
        .map(([elementId, keyframesData], idx) => ({
            id: `${sheetIdx}-anim-${idx}`,
            label: `@keyframes ${elementId}_anim`,
            cssText: generateKeyframeCSS(elementId, keyframesData),
            enabled: true,
            sheetIdx,
            ruleIdx: idx,
            isKeyframe: true
        }));

    setSvgStyles(prev => {
        // Remove old keyframe rules, keep user-created ones
        const nonKeyframes = prev.filter(r => !r.isKeyframe);
        return [...nonKeyframes, ...animRules];
    });
}

export default syncKeyframeStylesToDOM;