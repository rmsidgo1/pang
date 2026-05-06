interface Props {
  onClose: () => void
}

function ExitOverlay({ onClose }: Props) {
  return (
    <div className="exit-overlay">
      <div className="exit-overlay-box">
        <p className="exit-overlay-message">브라우저 탭을 닫아 종료하세요.</p>
        <button className="exit-overlay-btn" onClick={onClose}>
          확인
        </button>
      </div>
    </div>
  )
}

export default ExitOverlay
