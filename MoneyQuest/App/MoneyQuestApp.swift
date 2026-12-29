import SwiftUI
import UIKit
import WebKit

@main
struct MoneyQuestApp: App {
    var body: some Scene {
        WindowGroup {
            GameView()
                .ignoresSafeArea()
                .background(Color(red: 0.427, green: 0.702, blue: 0.973).ignoresSafeArea())
                .preferredColorScheme(.light)
        }
    }
}

/// Shows the quiz page that ships inside the app, so it works with no network.
struct GameView: UIViewRepresentable {
    func makeCoordinator() -> Coordinator { Coordinator() }

    func makeUIView(context: Context) -> WKWebView {
        let config = WKWebViewConfiguration()
        config.setURLSchemeHandler(BundleFiles(), forURLScheme: BundleFiles.scheme)
        config.allowsInlineMediaPlayback = true
        let view = WKWebView(frame: .zero, configuration: config)
        view.scrollView.contentInsetAdjustmentBehavior = .never
        view.isOpaque = false
        view.backgroundColor = .clear
        view.navigationDelegate = context.coordinator
        view.load(URLRequest(url: BundleFiles.home))
        return view
    }

    func updateUIView(_ view: WKWebView, context: Context) {}

    final class Coordinator: NSObject, WKNavigationDelegate {
        // iOS may end the page's process while the app is in the background; reload instead of staying blank.
        // Answers are saved after every question, so the round can be resumed.
        func webViewWebContentProcessDidTerminate(_ webView: WKWebView) { webView.reload() }
    }
}

/// Serves the files in the bundled "web" folder at quiz://app/, which gives the page a real
/// origin: fetch() and localStorage do not work reliably from file:// addresses.
final class BundleFiles: NSObject, WKURLSchemeHandler {
    static let scheme = "quiz"
    static let home = URL(string: "quiz://app/index.html")!
    private static let types = ["html": "text/html", "js": "text/javascript", "json": "application/json", "mp4": "audio/mp4", "png": "image/png", "webp": "image/webp"]

    func webView(_ webView: WKWebView, start task: any WKURLSchemeTask) {
        guard let url = task.request.url,
              let type = Self.types[url.pathExtension],
              let file = Bundle.main.url(forResource: url.lastPathComponent, withExtension: nil, subdirectory: "web"),
              let data = try? Data(contentsOf: file),
              let response = HTTPURLResponse(url: url, statusCode: 200, httpVersion: "HTTP/1.1", headerFields: [
                  "Content-Type": "\(type); charset=utf-8",
                  "Content-Length": "\(data.count)",
              ])
        else {
            task.didFailWithError(URLError(.fileDoesNotExist))
            return
        }
        task.didReceive(response)
        task.didReceive(data)
        task.didFinish()
    }

    func webView(_ webView: WKWebView, stop task: any WKURLSchemeTask) {}
}
