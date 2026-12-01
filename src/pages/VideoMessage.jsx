import PageShell from '../components/PageShell.jsx'
import VideoPlayer from '../components/VideoPlayer.jsx'
import { gift } from '../content.js'

export default function VideoMessage() {
  return (
    <PageShell className="video-page">
      <header className="section-header">
        <p className="eyebrow">The last page</p>
        <h1>{gift.videoTitle}</h1>
        <p className="subtitle">{gift.videoNote}</p>
      </header>
      <p className="closing">{gift.closingLine}</p>
      <p className="signature">— {gift.yourName}</p>
      <VideoPlayer src={gift.videoSrc} poster={gift.videoPoster} />
    </PageShell>
  )
}
