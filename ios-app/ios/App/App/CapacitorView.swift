import SwiftUI
import Capacitor

/// The whole screen is the game: no home line, no status bar, and a swipe at the edge needs two tries, so that a thumb does not leave the race.
public class GameViewController: CAPBridgeViewController {
    override public var prefersHomeIndicatorAutoHidden: Bool { false }
    override public var preferredScreenEdgesDeferringSystemGestures: UIRectEdge { .all }
    override public var prefersStatusBarHidden: Bool { true }
    override public var supportedInterfaceOrientations: UIInterfaceOrientationMask { .landscape }

    override public func viewDidLoad() {
        super.viewDidLoad()
        UIApplication.shared.isIdleTimerDisabled = true
    }
}

public struct CapacitorView: UIViewControllerRepresentable {
    public func makeUIViewController(context: Context) -> CAPBridgeViewController {
        GameViewController()
    }

    public func updateUIViewController(_ vc: CAPBridgeViewController, context: Context) {}
}
