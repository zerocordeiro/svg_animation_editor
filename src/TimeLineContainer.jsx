function TimelineContainer({ animationTime, setAnimationTime, totalTime, setTotalTime, currentTime, setCurrentTime }) {
    return (
        <section id="timelineContainer">
            <h3>Timeline</h3>
            <div className="timelineContainer">
                <div className="flex-row gap-bg">
                    <div className="timelineAnimationTime">
                        Animation time (ms):
                        <input type="number" value={animationTime} onChange={(e) => {
                            setAnimationTime(parseInt(e.target.value))
                            if(parseInt(e.target.value) > totalTime){
                                setTotalTime(parseInt(e.target.value))
                            }
                        }
                        }></input> ms
                    </div>

                    <div className="timelineTotalTime">
                        {/* This is just a reference so that the user will be aware of what's the "total" time of the animation based on the highest value of "Animation Time" for a given element  */}
                        Total time (ms):
                        <input type="number" value={totalTime} disabled></input> ms
                    </div>
                    <div className="timelineCurrentTime">
                        Current time:
                        <input type="number" value={currentTime} onChange={(e) => setCurrentTime(parseInt(e.target.value))}></input>
                    </div>
                </div>
                <input type="range" min="0" max="1000" value={currentTime / totalTime * 1000} onChange={(e) => setCurrentTime(parseInt(e.target.value) / 1000 * totalTime)} />
            </div>
            {/* <div id="timelineContainer">
            Timeline Container
        </div> */}
        </section>
    )
}
export default TimelineContainer;