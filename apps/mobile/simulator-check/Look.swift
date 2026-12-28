import XCTest

/// Opens the app the way somebody would, keeps a picture of each page, and stops if a page never comes.
final class Look: XCTestCase {
  let app = XCUIApplication(bundleIdentifier: "com.brainbuilder.app")
  let prefix = ProcessInfo.processInfo.environment["PREFIX"] ?? ""
  let folder = ProcessInfo.processInfo.environment["PICTURES"] ?? "/tmp/brainbuilder-pictures"

  override func setUp() { continueAfterFailure = false }

  func picture(_ name: String) {
    Thread.sleep(forTimeInterval: 0.8)
    let shot = XCUIScreen.main.screenshot()
    try? shot.pngRepresentation.write(to: URL(fileURLWithPath: "\(folder)/\(prefix)\(name).png"))
    print("LOOK: \(name)")
  }
  func find(_ kinds: [XCUIElement.ElementType], _ words: String, starts: Bool = false) -> XCUIElement {
    let like = NSPredicate(format: starts ? "label BEGINSWITH[c] %@" : "label CONTAINS[c] %@", words)
    for kind in kinds { let one = app.descendants(matching: kind).matching(like).firstMatch; if one.exists { return one } }
    return app.descendants(matching: kinds[0]).matching(like).firstMatch
  }
  func wait(_ words: String, _ seconds: TimeInterval = 40, _ kinds: [XCUIElement.ElementType] = [.staticText, .link, .button, .other]) {
    let end = Date().addingTimeInterval(seconds)
    while Date() < end { if find(kinds, words).exists { return }; Thread.sleep(forTimeInterval: 0.4) }
    picture("missing-\(name.filter(\.isLetter).suffix(18))")
    print("LOOK: page says \(app.debugDescription.prefix(30000).replacingOccurrences(of: "\n", with: " | "))")
    XCTFail("Never saw “\(words)”")
  }
  /// Scrolls down until it's well inside the screen, then taps it.
  func tap(_ words: String, _ kinds: [XCUIElement.ElementType] = [.link, .button], starts: Bool = false) {
    let whole = app.windows.firstMatch.frame, window = CGRect(x: 0, y: 110, width: whole.width, height: whole.height - 160)
    for _ in 0..<30 {
      let one = find(kinds, words, starts: starts)
      if one.exists, one.isHittable, window.contains(CGPoint(x: one.frame.midX, y: one.frame.midY)) { one.tap(); return }
      app.swipeUp(velocity: 700)
      Thread.sleep(forTimeInterval: 0.3)
    }
    picture("untapped-\(name.filter(\.isLetter).suffix(18))")
    print("LOOK: page says \(app.debugDescription.prefix(30000).replacingOccurrences(of: "\n", with: " | "))")
    XCTFail("Couldn’t reach “\(words)”")
  }
  func down(_ name: String, _ times: Int) { for i in 1...times { app.swipeUp(velocity: 900); picture("\(name)-\(i)") } }
  func open() {
    app.launch()
    XCTAssertTrue(app.wait(for: .runningForeground, timeout: 60), "It never came to the front")
    wait("Explore", 90)
  }
  /// The tabs sit at the very bottom, so nothing has to scroll to reach one.
  func explore() {
    let tab = app.descendants(matching: .any).matching(NSPredicate(format: "label == %@", "Explore")).firstMatch
    XCTAssertTrue(tab.waitForExistence(timeout: 30)); print("LOOK: tab is \(tab.elementType.rawValue) at \(tab.frame)")
    tab.coordinate(withNormalizedOffset: CGVector(dx: 0.5, dy: 0.5)).tap()
  }
  func course() { open(); explore(); wait("Coding interviews"); tap("Coding interviews"); wait("The way there") }

  func test1_FirstScreen() { open(); picture("01-first-screen"); XCTAssertEqual(app.state, .runningForeground) }
  func test2_Course() {
    open(); explore(); wait("Coding interviews"); picture("02-explore")
    tap("Coding interviews"); wait("The way there"); picture("03-course"); down("03-course", 6)
    for _ in 1...14 { app.swipeUp(velocity: 2500) }; picture("03-course-end")
  }
  func test8d_Tabs() {
    open()
    for one in ["For you", "Shelf", "Bench"] { app.descendants(matching: .any).matching(NSPredicate(format: "label == %@", one)).firstMatch.coordinate(withNormalizedOffset: CGVector(dx: 0.5, dy: 0.5)).tap(); Thread.sleep(forTimeInterval: 5); picture("20-\(one.replacingOccurrences(of: " ", with: "-"))")
      if one == "For you" { print("LOOK: feed \(app.debugDescription.prefix(9000).replacingOccurrences(of: "\n", with: " | "))"); Thread.sleep(forTimeInterval: 15); picture("20-For-you-later"); app.swipeUp(); Thread.sleep(forTimeInterval: 3); picture("20-For-you-next") } }
  }
  func test8b_Approach() {
    course(); tap("Tree recursion", [.button, .disclosureTriangle, .other, .staticText]); picture("17-approach"); down("17-approach", 1)
    tap("put the lines in order, Row by row"); wait("Lines to place", 40, [.other, .staticText, .any]); picture("18-lines"); down("18-lines", 1)
  }
  func test8c_WindowLesson() {
    course(); tap("Sliding window", [.button, .disclosureTriangle, .other, .staticText]); tap("Stretch and squeeze"); wait("How you’d know"); picture("19-window")
    for i in 1...3 { let on = find([.button], "Keep going"); if !on.exists { break }; tap("Keep going", [.button]); picture("19-window-part-\(i)"); down("19-window-part-\(i)", 2) }
  }
  func test9_TimedTest() {
    course(); tap("A timed test"); wait("Pick a test"); picture("04-tests")
    tap("Start A first call", [.button]); wait("Read them all"); picture("05-test-board")
    app.webViews.links.element(boundBy: 1).tap(); wait("Exactly what to return", 60, [.staticText, .other]); picture("06-test-question"); app.swipeUp(); picture("06-test-question-1")
    let code = app.descendants(matching: .any).matching(NSPredicate(format: "label == %@", "Code")).firstMatch; if code.exists { print("LOOK: code is \(code.elementType.rawValue)"); code.tap(); picture("07-test-code") }
  }
  func test4_NightBefore() { course(); tap("The night before"); wait("Whatever they ask"); picture("08-night-before"); down("08-night-before", 3) }
  func test3_Lesson() {
    course(); tap("Start", [.link], starts: true)
    wait("Keep going", 40, [.button]); picture("09-lesson"); down("09-lesson", 1)
    for i in 1...3 { let on = find([.button], "Keep going"); if !on.exists { break }; tap("Keep going", [.button]); down("10-lesson-part-\(i)", 1) }
  }
  func test5_AboutYou() { course(); tap("Questions about you"); wait("Your stories"); picture("11-about-you"); tap("Ask me one", [.button]); wait("Say it out loud"); picture("12-about-you-asked") }
  func test6_WholeInterview() { course(); tap("A whole interview"); wait("Start", 40, [.button]); picture("13-whole-interview") }
  func test7_WhichApproach() { course(); tap("Which approach?", [.link], starts: true); wait("How would you go about it?"); picture("14-which-approach"); down("14-which-approach", 1) }
  func test8_Round() { course(); tap("A practice round"); wait("Say it back out loud"); picture("15-round"); tap("I know what it", [.button]); wait("The slow way"); picture("16-round-plan") }
}
