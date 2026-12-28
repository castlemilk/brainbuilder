# A project with one UI test in it, made fresh each time so that the app's own project isn't touched.
require "fileutils"
require "xcodeproj"
out = ARGV.fetch(0)
FileUtils.mkdir_p(out)
FileUtils.cp(File.join(__dir__, "Look.swift"), out)
project = Xcodeproj::Project.new(File.join(out, "Look.xcodeproj"))
target = project.new_target(:ui_test_bundle, "Look", :ios, "17.0")
target.add_file_references([project.main_group.new_file("Look.swift")])
target.build_configurations.each do |one|
  one.build_settings.merge!("PRODUCT_BUNDLE_IDENTIFIER" => "com.brainbuilder.look", "GENERATE_INFOPLIST_FILE" => "YES", "SWIFT_VERSION" => "5.0",
    "CODE_SIGN_IDENTITY" => "-", "CODE_SIGN_STYLE" => "Manual", "TARGETED_DEVICE_FAMILY" => "1,2", "ARCHS" => "arm64")
end
project.save
scheme = Xcodeproj::XCScheme.new
scheme.add_test_target(target)
scheme.save_as(project.path, "Look", true)
