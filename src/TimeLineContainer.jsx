import React from 'react';
import ElementList from './ElementList.jsx';

function TimelineContainer({ animationTime, setAnimationTime, maxTime, currentTime, setCurrentTime , selectedEl, keyframes, addKeyframeAtCurrentTime, removeKeyframe , svgTree, selectElement, stylesByElementId }) {
    function updateAnimationTime(e){
        if (e.target.value < 0) {
            e.target.value = 0;
        }
        setAnimationTime(parseInt(e.target.value));
    }
    return (
        <div id="timelineContainer">
                <div id="timelineValues" className="flex-row gap-bg">
                    <div id="timelineTotalTime" className="timelineTimeElement">
                        Animation time (ms):
                        <input type="number" value={animationTime} onChange={updateAnimationTime}></input> ms
                    </div>
                    <div id="timelineCurrentTime" className="timelineTimeElement">
                        Current time:
                        <input type="number" value={currentTime} onChange={(e) => setCurrentTime(Math.max(0, Math.min(maxTime, parseInt(e.target.value) || 0)))}></input> ms
                    </div>
                    <div id="timelineMaxTime" className="timelineTimeElement">
                        Max time: {maxTime} ms
                    </div>
                    {selectedEl && (
                        <button onClick={addKeyframeAtCurrentTime} className="addKeyframeBtn">
                            Add Keyframe
                        </button>
                    )}
                </div>
            <div id="timelineItems" className="flex-row gap-md">
                <ElementList 
                svgTree={svgTree}
                selectedEl={selectedEl}
                selectElement={selectElement}
                stylesByElementId={stylesByElementId}
                hierarchy = {0}
                maxTime={maxTime}
                animationTime={animationTime}
                currentTime={currentTime}
                setCurrentTime={setCurrentTime}
                />
                
                {selectedEl && keyframes[selectedEl] && keyframes[selectedEl].length > 0 && (
                    <div className="keyframesList">
                        <h4>Keyframes for {selectedEl}:</h4>
                        <ul>
                            {keyframes[selectedEl].map((kf, idx) => (
                                <li key={idx} className="keyframeItem">
                                    <span>{kf.frame.toFixed(1)}% - {Object.keys(kf.styles).join(', ')}</span>
                                    <button onClick={() => removeKeyframe(selectedEl, idx)} className="removeKeyframeBtn">Remove</button>
                                </li>
                            ))}
                        </ul>
                    </div>
                )}
            </div>
        </div>
    )
}
export default TimelineContainer;