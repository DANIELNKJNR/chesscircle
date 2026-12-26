// The one place the opponent's voice plays from. Kept in its own component so the game page
// never passes a ref around while it renders.
export default function VoiceAudio({ attach }) {
  return <audio ref={attach} autoPlay playsInline className="hidden" />
}
