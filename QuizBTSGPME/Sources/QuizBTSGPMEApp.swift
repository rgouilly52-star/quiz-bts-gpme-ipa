import SwiftUI

@main
struct QuizBTSGPMEApp: App {
    var body: some Scene {
        WindowGroup {
            WebQuizView()
                .ignoresSafeArea(.container, edges: .bottom)
        }
    }
}