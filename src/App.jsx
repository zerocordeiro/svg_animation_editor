import { useState, useRef, useEffect } from 'react'
import './App.css'
import TimelineContainer from './TimeLineContainer.jsx';
import traverseElements from './assets/js/traverseElements.js';
import ElementList from './ElementList.jsx';
import RuleInputs from './RuleInputs.jsx';
import syncKeyframeStylesToDOM from './assets/js/animationStylesheets.js';


const RULES_CONFIG = [
  {
    inputId: "ruleInputStrokeWidth",
    inputLabel: "Stroke Width",
    inputType: "number",
    rule: "stroke-width",
    inputToggle: "ruleToggleStrokeWidth"
  },
  {
    inputId: "ruleInputStrokeColor",
    inputLabel: "Stroke Color",
    inputType: "color",
    rule: "stroke",
    inputToggle: "ruleToggleStrokeColor"
  },
  {
    inputId: "ruleInputFillColor",
    inputLabel: "Fill Color",
    inputType: "color",
    rule: "fill",
    inputToggle: "ruleToggleFillColor"
  },
  {
    inputId: "ruleInputOpacity",
    inputLabel: "Opacity",
    inputType: "number",
    otherProps: { min: 0, max: 1, step: 0.05 },
    rule: "opacity",
    inputToggle: "ruleToggleOpacity"
  },
  {
    inputId: "ruleInputTransformOrigin",
    inputLabel: "Transform Origin",
    inputType: "options",
    otherProps: {},
    options: [
      { value: 'center', label: 'Center' },
      { value: 'top', label: 'Top' },
      { value: 'bottom', label: 'Bottom' },
      { value: 'left', label: 'Left' },
      { value: 'right', label: 'Right' }
    ],
    rule: "transform-origin",
    inputToggle: "ruleToggleTransformOrigin"
  },
  {
    inputId: "ruleInputTransformBox",
    inputLabel: "Transform Box",
    inputType: "options",
    otherProps: {},
    options: [
      { value: 'content-box', label: 'Content Box' },
      { value: 'border-box', label: 'Border Box' },
      { value: 'fill-box', label: 'Fill Box' },
      { value: 'stroke-box', label: 'Stroke Box' },
      { value: 'view-box', label: 'View Box' }
    ],
    rule: "transform-box",
    inputToggle: "ruleToggleTransformBox"
  },
  {
    rule: "transform",
    label: "Transform",
    inputs: [
      {
        inputId: "ruleInputTranslateX",
        inputLabel: "Translate X (px)",
        inputType: "number",
        rule: "translateX",
        inputToggle: "ruleToggleTranslateX"
      },
      {
        inputId: "ruleInputTranslateY",
        inputLabel: "Translate Y (px)",
        inputType: "number",
        rule: "translateY",
        inputToggle: "ruleToggleTranslateY"
      },
      {
        inputId: "ruleInputRotate",
        inputLabel: "Rotate (deg)",
        inputType: "number",
        rule: "rotate",
        inputToggle: "ruleToggleRotate"
      }
    ]
  }
];





// ...existing code...
function applyStylesToDom(stylesMap) {
  const svgView = document.getElementById('svgView');
  if (!svgView) return;

  // We use Object.entries next, which will return an array of [key, value] pairs from the stylesMap object. We then iterate over this array using forEach.
  // For each pair, we destructure it into elId (the key) and rules (the value). We then use querySelector to find the target element in the DOM by its ID. If the element is found, we iterate over the rules object and apply each CSS rule to the target element using setProperty.
  Object.entries(stylesMap).forEach(([elId, rules]) => {
    const targetEl = svgView.querySelector(`#${CSS.escape(elId)}`); //CSS.escape() makes the string safe to use with the selector
    if (!targetEl) return;

    Object.entries(rules).forEach(([rule, value]) => {
      if (value !== '') {
        targetEl.style.setProperty(rule, value);
      }
    });
  });
}


function downloadSVG(setCurrentTime) {
  setCurrentTime(0); // Reset timeline to start before downloading
  const svgView = document.getElementById('svgView');
  const svgElement = svgView?.querySelector('svg');

  if (!svgElement) {
    alert('No SVG loaded');
    return;
  }

  const svgContent = svgElement.outerHTML;

  // Need to go through the SVG code and regularize the animations by changing their "animation-play-state" to "running" and making the "animation-iteration-count" infinite

  const blob = new Blob([svgContent], { type: 'image/svg+xml' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `animated-${Date.now()}.svg`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
function updateRule(ruleName, patch, ruleState, setRuleState, changeRules) {
  // this needs to account for the fact that the ruleState is an object with keys as rule names and values as objects with enabled and value properties. So we need to update the specific rule's enabled or value property based on the patch provided.
  // We also need to create a special case for the transform rule, which is a composite of translateX, translateY, and rotate. When any of these are updated, we need to recompute the transform string and update the 'transform' rule accordingly.

  if (ruleName === 'opacity') {
    const val = parseFloat(patch.value);
    if (val < 0 || val > 1) {
      alert('Opacity must be between 0 and 1');
      return;
    }
  }

  if (['translateX', 'translateY', 'rotate'].includes(ruleName)) {
    // Update the specific transform component
    setRuleState(prev => {
      const newState = {
        ...prev,
        [ruleName]: { ...prev[ruleName], ...patch }
      };
      const { translateX, translateY, rotate } = newState;
      newState.transform = {
        ...newState.transform,
        value: `translate(${translateX.value}px, ${translateY.value}px) rotate(${rotate.value}deg)`
      };
      return newState;
    });
  } else {
    // Update the specific rule
    setRuleState(prev => ({
      ...prev,
      [ruleName]: { ...prev[ruleName], ...patch }
    }));
  }
  console.log('Updated rule state: ', ruleState);
  console.log('Type of the object that contains the rules: ', typeof ruleState);
  // Now we'll go through all the rules in the rulestate to check if any of them is "active". If they are, we will execute changeRules().
}
function App() {
  const [maxTime, setMaxTime] = useState(1000); // total time in milliseconds - this will need to be updated based on the highest animation time of any element in the SVG. It will be used to set the max value of the timeline slider

  const [animationTime, setAnimationTime] = useState(1000); // total time in milliseconds
  const [currentTime, setCurrentTime] = useState(0); // total time in milliseconds

  // we need an object in which to store the SVG file
  // const [svgFile, setSvgFile] = useState(null);
  // we also need an object that will store the svg structure, as in an object that will represent the svg structure, so we can manipulate it later on.
  const [svgDoc, setSvgDoc] = useState(null);

  const [selectedEl, setSelectedEl] = useState(null);

  const [svgTree, setSvgTree] = useState([]);

  const [stylesByElementId, setStylesByElementId] = useState({});

  const [keyframes, setKeyframes] = useState({
    // { [elementId]: [{ frame: 0, styles: {...} }, { frame: 30, styles: {...} }] }
  });
  const [currentFrame, setCurrentFrame] = useState(0);

  const selectedElRef = useRef(null);

  const [ruleState, setRuleState] = useState({
    'stroke-width': { enabled: false, value: stylesByElementId[selectedEl]?.['stroke-width'] || '' },
    'stroke': { enabled: false, value: stylesByElementId[selectedEl]?.['stroke'] || '' },
    'fill': { enabled: false, value: stylesByElementId[selectedEl]?.['fill'] || '' },
    'opacity': { enabled: false, value: stylesByElementId[selectedEl]?.['opacity'] || '' },
    'transform-box': { enabled: false, value: stylesByElementId[selectedEl]?.['transform-box'] || '' },
    'transform-origin': { enabled: false, value: stylesByElementId[selectedEl]?.['transform-origin'] || '' },
    'transform': { enabled: false },
    'translateX': { enabled: false, value: stylesByElementId[selectedEl]?.['translateX'] || '0' },
    'translateY': { enabled: false, value: stylesByElementId[selectedEl]?.['translateY'] || '0' },
    'rotate': { enabled: false, value: stylesByElementId[selectedEl]?.['rotate'] || '0' }
  });


  const [svgStyles, setSvgStyles] = useState([]);


  // tThis changes the selected element in the state and also in the ref, so that it can be used in other functions without waiting for the state to update.
  function selectElement(elId) {
    selectedElRef.current = elId; // sync immediately

    setSelectedEl(elId);
    console.log('selected element: ', elId);
    // const svgView = document.getElementById('svgView');
    // svgView.querySelectorAll('.selectedSvgElement').forEach(el => el.classList.remove('selectedSvgElement'));
    // const selectedElement = svgView.querySelector(`#${elId}`);
    // selectedElement && selectedElement.classList.add('selectedSvgElement');
  }


  function changeRules() {
    const currentElId = selectedElRef.current;
    if (!currentElId) {
      alert('No element selected.');
      return;
    }
    const rulesToApply = Object.fromEntries(
      Object.entries(ruleState)
        .filter(([, config]) => config.enabled && config.value !== '')
        .map(([ruleName, config]) => [ruleName, config.value])
    );
    if (Object.keys(rulesToApply).length === 0) {
      alert('No rules to apply.');
      return;
    }
    setStylesByElementId(prev => ({
      ...prev,
      [currentElId]: {
        ...(prev[currentElId] || {}),
        ...rulesToApply
      }
    }));

  }
  function handlePlay() {
    console.log('Play button clicked');
    document.querySelectorAll('#svgView *').forEach(el => {
      const styleEl = el.querySelector(':scope > style');
      if (styleEl && styleEl.innerHTML.includes('animation-name')) {
        // 1. Override the stylesheet animation with "none" via inline style
        el.style.animation = 'none';
        // 2. Force a reflow — this makes the browser "forget" the animation state
        void el.offsetWidth;
        // 3. Clear the inline override so the stylesheet takes back control
        el.style.animation = '';
        // 4. Ensure play state is running in the style tag
        styleEl.innerHTML = styleEl.innerHTML.replace(
          /animation-play-state:\s*(paused|running)/g,
          'animation-play-state: running; animation-iteration-count: infinite'
        );
      }
    });
  }

  function getFramePercentage() {
    if (maxTime === 0) return 0;
    return (currentTime / maxTime) * 100;
  }

  function addKeyframeAtCurrentTime() {
    const currentElId = selectedElRef.current;
    if (!currentElId) {
      alert('No element selected.');
      return;
    }

    const framePercent = getFramePercentage();
    const frameStyles = Object.fromEntries(
      Object.entries(ruleState)
        .filter(([, config]) => config.enabled && config.value !== '')
        .map(([ruleName, config]) => [ruleName, config.value])
    );

    if (Object.keys(frameStyles).length === 0) {
      alert('No rules defined. Set some rules first.');
      return;
    }

    setKeyframes(prev => ({
      ...prev,
      [currentElId]: [
        ...(prev[currentElId] || []),
        { frame: framePercent, styles: frameStyles }
      ]
    }));

    console.log(`Keyframe added for ${currentElId} at ${framePercent.toFixed(2)}%`);
  }

  function removeKeyframe(elementId, frameIndex) {
    setKeyframes(prev => ({
      ...prev,
      [elementId]: prev[elementId].filter((_, idx) => idx !== frameIndex)
    }));
  }

  function editKeyframeStyles(elementId, frameIndex, newStyles) {
    setKeyframes(prev => {
      const updatedFrames = [...prev[elementId]];
      updatedFrames[frameIndex] = {
        ...updatedFrames[frameIndex],
        styles: newStyles
      };
      return {
        ...prev,
        [elementId]: updatedFrames
      };
    });
  }

  function applyAnimationPreviewDelay() {
    const svgView = document.getElementById('svgView');
    if (!svgView || maxTime === 0) return;

    Object.entries(keyframes).forEach(([elementId, keyframesData]) => {
      if (!keyframesData || keyframesData.length === 0) return;

      const targetEl = svgView.querySelector(`#${CSS.escape(elementId)}`);
      if (!targetEl) return;

      // Apply animation styles with negative delay for scrubbing
      targetEl.style.animationName = `${elementId}_anim`;
      targetEl.style.animationDuration = `${maxTime}ms`;
      targetEl.style.animationTimingFunction = 'linear';
      targetEl.style.animationFillMode = 'forwards';
      targetEl.style.animationPlayState = 'paused';
      targetEl.style.animationDelay = `-${currentTime}ms`;
    });
  }


  function toggleStyle(id) {
    // this function goes through the array of rules and toggles the enabled property of the rule with the given id. It then updates the state with the new array of rules.
    const updated = svgStyles.map(r => r.id === id ? { ...r, enabled: !r.enabled } : r);
    setSvgStyles(updated);

    // Group rules back by sheet and rewrite each style element
    const styleEls = document.querySelectorAll('#svgView style');
    styleEls.forEach((styleEl, sheetIdx) => {
      const sheetRules = updated.filter(r => r.sheetIdx === sheetIdx);
      styleEl.innerHTML = sheetRules
        .filter(r => r.enabled)
        .map(r => r.cssText)
        .join('\n');
    });
  }

  async function handleFileChange(event) {
    const svgView = document.getElementById('svgView');
    // this will check the uploaded file and first see if it is a SVG. If it isn't, it will alert the user that the file is not a SVG and end the execution. If it is a SVG, it will alert the user that the file has been changed.

    const file = event.target.files[0];
    if (file && file.type === 'image/svg+xml') {
      // alert('File changed');
    } else {
      alert('The selected file is not a SVG.');
      return;
    }
    console.log(file);
    // after checking that the file is a svg, it will read the file and parse it as an object. It will then log the object to the console.
    const reader = new FileReader();
    reader.onload = async function (e) {
      await readSVG(e);
    };
    async function readSVG(e) {
      const svgString = e.target.result;
      const parser = new DOMParser();
      const svgParsed = parser.parseFromString(svgString, 'image/svg+xml');

      console.log('svg parsed: ', svgParsed);

      let groups = [];
      let elements = [];

      const svgStyle = svgParsed.querySelector('style');
      console.log('SVG style: ', svgStyle);

      // We'll make a function that will be used recursively to check the elements inside other elements in the SVG. For example, it will be used to check insige a group and if this group has anopther group as a child it will execute the same function to see inside this child group. The data will be organized as an object with the parameters: tag, id, classList, contents (Array of objects with the same structure).



      let svgStructureArray = [];

      Array.from(svgParsed.querySelectorAll('svg > *')).forEach(element => {
        svgStructureArray.push(traverseElements(element));

        // These IFs are just to get the groups and elements arrays, which may be used for the groups and elements
        if (element.tagName === 'g') { // Groups are <g> tags
          // console.log('group found: ', element);
          groups.push({
            id: element.id,
            attributes: Object.keys(element.attributes)
          });
        } else {
          // console.log('element found: ', element);
          elements.push({
            tag: element.tagName,
            id: element.id,
            attributes: Object.keys(element.attributes)
          });
        }
      });

      setSvgTree(svgStructureArray);
      // Traverse through all SVG elements

      // You can now work with the groups and elements arrays
      console.log('groups: ', groups);
      console.log('elements: ', elements);

      console.log('svg structure: ', svgStructureArray); // This will now show the correct structure

      setSvgDoc(svgParsed);
      console.log('svg contents:', svgDoc);

      setStylesByElementId({}); // clears stylesByElementId state

      setKeyframes({}); // Reset keyframes
      setCurrentTime(0); // Reset timeline to start
      svgView.innerHTML = svgParsed.documentElement.outerHTML;

      // Read rules AFTER injection so .sheet is available
      const rules = [];
      svgView.querySelectorAll('style').forEach((styleEl, sheetIdx) => {
        const sheet = styleEl.sheet;
        if (!sheet) return;
        Array.from(sheet.cssRules).forEach((rule, ruleIdx) => {
          rules.push({
            id: `${sheetIdx}-${ruleIdx}`,
            label: rule.selectorText || rule.cssText.split('{')[0].trim(),
            cssText: rule.cssText,
            enabled: true,
            sheetIdx,
            ruleIdx
          });
        });
      });
      setSvgStyles(rules);

      console.log('Styles after reading: ', rules);

      return false;
    }

    console.log('Styles after reading: ', svgStyles);
    svgStyles.forEach(rule => {
      console.log('rule:', rule, 'rule.id: ', rule.id);
    });

    reader.readAsText(file);
  }

  useEffect(() => {
    applyStylesToDom(stylesByElementId);
  }, [stylesByElementId, svgDoc]);

  useEffect(() => {
    // highlight selected element
    const svgView = document.getElementById('svgView');
    svgView?.querySelectorAll('.selectedSvgElement').forEach(el => el.classList.remove('selectedSvgElement'));
    const el = svgView?.querySelector(`#${CSS.escape(selectedEl)}`);
    el?.classList.add('selectedSvgElement');
  }, [selectedEl, svgDoc]);

  useEffect(() => {
    // rewrite style tags from svgStyles state
    const svgView = document.getElementById('svgView');
    svgView?.querySelectorAll('style').forEach((styleEl, sheetIdx) => {
      const sheetRules = svgStyles.filter(r => r.sheetIdx === sheetIdx && r.enabled);
      styleEl.innerHTML = sheetRules.map(r => r.cssText).join('\n');
    });
  }, [svgStyles, svgDoc]);

  useEffect(() => {
    syncKeyframeStylesToDOM(keyframes, setSvgStyles);
  }, [keyframes, svgDoc]);

  useEffect(() => {
    applyAnimationPreviewDelay();
  }, [currentTime, keyframes, maxTime]);

  useEffect(() => {
    // Auto-apply rules whenever ruleState changes
    const currentElId = selectedElRef.current;
    if (!currentElId) return;

    const rulesToApply = Object.fromEntries(
      Object.entries(ruleState)
        .filter(([, config]) => config.enabled && config.value !== '')
        .map(([ruleName, config]) => [ruleName, config.value])
    );

    if (Object.keys(rulesToApply).length === 0) return;

    setStylesByElementId(prev => ({
      ...prev,
      [currentElId]: {
        ...(prev[currentElId] || {}),
        ...rulesToApply
      }
    }));
  }, [ruleState, selectedEl]);

  function addKeyframe(elementId, frame, styles) {
    setKeyframes(prev => ({
      ...prev,
      [elementId]: [
        ...(prev[elementId] || []),
        { frame, styles }
      ]
    }));
    // This automatically triggers the effect above
  }


  return (
    <>
      <section id="appContainer">
        <div id="gridViewContainer" className="fullwidth">

          <div id="propertiesList">
            Properties List
            <button id="playBtn" onClick={handlePlay}>Play</button>
            {/* <span className="ruleSetter">
            <input type="checkbox" id="toggleAnimatedElement" />
            <label htmlFor="toggleAnimatedElement">Animated Element</label>
          </span> */}


            {RULES_CONFIG.map(rule => (
              rule.rule === 'transform' ? (
                <div key={rule.rule} className="ruleBox transformRuleGroup">
                  <span className="ruleGroupLabel">{rule.label}</span>
                  {rule.inputs.map(input => (
                    <RuleInputs
                      key={input.rule}
                      rule={input}
                      state={ruleState[input.rule] ?? { enabled: true, value: '' }}
                      onUpdate={updateRule}
                      ruleState={ruleState}
                      setRuleState={setRuleState}
                    />
                  ))}
                </div>
              ) : (
                <RuleInputs
                  key={rule.rule}
                  rule={rule}
                  state={ruleState[rule.rule] ?? { enabled: true, value: '' }}
                  onUpdate={updateRule}
                  ruleState={ruleState}
                  setRuleState={setRuleState}
                />
              )
            ))}

            <button id="DownloadSVGBtn" onClick={() => downloadSVG(setCurrentTime)}>
              Download SVG
            </button>
          </div>
          <div id="svgDisplay">
            Display
            {/* I will insert an input which will be expecting a svg. It will get this SVG, then read it and parse it as an object */}
            <input id="svgInput" type="file" accept=".svg" onChange={handleFileChange} />
            <span id="svgView"></span>
          </div>
          <div id="svgStylesListContainer">
            Pre-existing Rules:
            <ul id="svgStylesList">
              {svgStyles.map(rule => (
                <li key={rule.id}>
                  <label>
                    <input
                      type="checkbox"
                      checked={rule.enabled}
                      onChange={() => toggleStyle(rule.id)}
                    />
                    {rule.label}
                  </label>
                </li>
              ))}
            </ul>
          </div>
        </div>
        <TimelineContainer
          animationTime={animationTime}
          setAnimationTime={setAnimationTime}
          maxTime={maxTime}
          currentTime={currentTime}
          setCurrentTime={setCurrentTime}
          selectedEl={selectedEl}
          keyframes={keyframes}
          addKeyframeAtCurrentTime={addKeyframeAtCurrentTime}
          removeKeyframe={removeKeyframe}
          svgTree={svgTree}
          selectElement={selectElement}
          stylesByElementId={stylesByElementId}
        />

        {/* <div id="timelineContainer">
          Timeline Container
        </div> */}
      </section>
    </>
  )
}

export default App
