// class svgElementController {
//     constructor(elId) {
//         this.elId = elId;
//         this.keyframes = [];
//     }
//     init() {
        
//     }
//     setStroke(color, width){
//         this.element.setAttribute('stroke', color);
//         this.element.setAttribute('stroke-width', width);
//     }
//     getStroke(){
//         return {
//             color: this.element.getAttribute('stroke'),
//             strokeWidth: this.element.getAttribute('stroke-width')
//         }
//     }
//     setKeyframes(keyframes) {
//         this.keyframes = keyframes;
//     }
    
//     changeCssRules(targetEl, rulesToApply) {
//         if (!targetEl) return;
//         Object.entries(rulesToApply).forEach(([rule, value]) => {
//             if (value !== '' && rule !== 'transform') targetEl.style.setProperty(rule, value);
//         });

//         let elStyle = targetEl.querySelector(':scope > style');
//         if (!elStyle) {
//             elStyle = document.createElement('style');
//             targetEl.appendChild(elStyle);
//         }

//         const elClasses = targetEl.classList.length > 0
//             ? '.' + Array.from(targetEl.classList).join('.')
//             : '';

//         const elAnimCss = `#${targetEl.id}${elClasses} {
//             animation-name: ${targetEl.id}_anim;
//             transform-origin: center;
//             animation-duration: 5s;
//             animation-timing-function: linear;
//             animation-iteration-count: 1;
//             animation-play-state: running;
//         }`;

//         elStyle.type = 'text/css';
//         elStyle.innerHTML = elAnimCss;
//     }
            
// }
let elCounter = 0;

function traverseElements(element) {
    const elementData = {
        tag: element.tagName,
        id: element.id ? element.id : `el_${element.tagName.toLowerCase()}_${elCounter++}`,
        classList: Array.from(element.classList),
        children: []
    };
    
    if (!element.id) {
        element.id = elementData.id;
    }

    for (const child of Array.from(element.children)) {
        elementData.children.push(traverseElements(child));
    }

    return elementData;
}

export default traverseElements;