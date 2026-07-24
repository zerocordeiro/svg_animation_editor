import React from 'react';
import ElementList from './ElementList.jsx';

function TimelineContainer({ animationTime, setAnimationTime, totalTime, setTotalTime, currentTime, setCurrentTime , selectedEl, keyframes, addKeyframeAtCurrentTime, removeKeyframe , svgTree, selectElement, stylesByElementId }) {
    return (
        <div className="timelineContainer">
                <div className="flex-row gap-bg">
                    <div className="timelineTotalTime">
                        Total time (ms):
                        <input type="number" value={totalTime} onChange={(e) => setTotalTime(Math.max(1, parseInt(e.target.value) || 1000))}></input> ms
                    </div>
                    <div className="timelineCurrentTime">
                        Current time:
                        <input type="number" value={currentTime} onChange={(e) => setCurrentTime(Math.max(0, Math.min(totalTime, parseInt(e.target.value) || 0)))}></input> ms
                    </div>
                    {selectedEl && (
                        <button onClick={addKeyframeAtCurrentTime} className="addKeyframeBtn">
                            Add Keyframe
                        </button>
                    )}
                </div>
            <div className="flex-row gap-md">
                <ElementList 
                svgTree={svgTree}
                selectedEl={selectedEl}
                selectElement={selectElement}
                stylesByElementId={stylesByElementId}
                />
                <input
                    type="range"
                    min="0"
                    max={totalTime}
                    value={currentTime}
                    onChange={(e) => setCurrentTime(parseInt(e.target.value))}
                    style={{ width: '100%' }}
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