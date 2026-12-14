// Converts photos (HEIC/JPG/PNG) into web-ready background tiles.
//   swift scripts/optimize-photos.swift <out-dir> <maxPixels> <quality 0-1> <in1> [<in2> …]
// Outputs <out-dir>/01.jpg, 02.jpg … in argument order.
// - Applies EXIF orientation (pixels are rotated, so no orientation tag is needed).
// - Writes NO metadata: EXIF, GPS location, camera info are all dropped.
import Foundation
import ImageIO
import UniformTypeIdentifiers

let args = CommandLine.arguments
guard args.count >= 5, let maxPx = Int(args[2]), let quality = Double(args[3]) else {
  FileHandle.standardError.write("usage: optimize-photos.swift <out-dir> <maxPixels> <quality> <inputs…>\n".data(using: .utf8)!)
  exit(1)
}
let outDir = URL(fileURLWithPath: args[1], isDirectory: true)
try? FileManager.default.createDirectory(at: outDir, withIntermediateDirectories: true)

for (i, path) in args.dropFirst(4).enumerated() {
  let inURL = URL(fileURLWithPath: path)
  guard let src = CGImageSourceCreateWithURL(inURL as CFURL, nil) else { print("skip (unreadable): \(path)"); continue }
  let opts: [CFString: Any] = [
    kCGImageSourceCreateThumbnailFromImageAlways: true,
    kCGImageSourceCreateThumbnailWithTransform: true,   // bake in orientation
    kCGImageSourceThumbnailMaxPixelSize: maxPx,
  ]
  guard let img = CGImageSourceCreateThumbnailAtIndex(src, 0, opts as CFDictionary) else { print("skip (decode failed): \(path)"); continue }
  let name = String(format: "%02d.jpg", i + 1)
  let outURL = outDir.appendingPathComponent(name)
  guard let dst = CGImageDestinationCreateWithURL(outURL as CFURL, UTType.jpeg.identifier as CFString, 1, nil) else { continue }
  // Only the compression setting is passed — no source properties — so nothing identifying is copied.
  CGImageDestinationAddImage(dst, img, [kCGImageDestinationLossyCompressionQuality: quality] as CFDictionary)
  if CGImageDestinationFinalize(dst) {
    let size = (try? FileManager.default.attributesOfItem(atPath: outURL.path)[.size] as? Int) ?? 0
    print("\(name)  \(img.width)x\(img.height)  \(size / 1024)KB  ← \(inURL.lastPathComponent)")
  }
}
