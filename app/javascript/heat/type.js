/**
 * Type as the image of a heat program: white letters on black read as the hottest thing in
 * the room, with a blurred copy behind them as warm air. `|` starts a new line.
 */
export default async function drawType({ text, stage, size = .5, halo = 24, align = 'center', canvas = document.createElement('canvas') }) {
    await document.fonts.load('600 200px "Zalando Sans Expanded"').catch(() => {})
    // Same shape as the stage, so cover-fitting never crops the words.
    canvas.width = 2048
    canvas.height = Math.round(2048 * Math.max(.3, (stage.clientHeight || 1024) / (stage.clientWidth || 2048)))
    const ctx = canvas.getContext('2d')
    const font = (px) => `600 ${px}px "Zalando Sans Expanded", "Arial Black", sans-serif`
    ctx.fillStyle = '#000'
    ctx.fillRect(0, 0, canvas.width, canvas.height)
    const lines = text.split('|')
    const wanted = canvas.height * size / Math.max(1, lines.length)
    ctx.font = font(wanted)
    ctx.textBaseline = 'middle'
    ctx.textAlign = align
    const room = canvas.width * (align === 'left' ? .91 : .82)
    const widest = Math.max(...lines.map((line) => ctx.measureText(line).width))
    const fit = widest > room ? wanted * room / widest : wanted
    ctx.font = font(fit)
    const x = align === 'left' ? canvas.width * .045 : canvas.width / 2
    const draw = () => lines.forEach((line, i) => ctx.fillText(line, x, canvas.height / 2 + (i - (lines.length - 1) / 2) * fit * 1.05))
    if (halo) {
        ctx.filter = `blur(${halo}px)`
        ctx.fillStyle = '#9a9a9a'
        draw()
        ctx.filter = 'none'
    }
    ctx.fillStyle = '#fff'
    draw()
    return canvas
}
