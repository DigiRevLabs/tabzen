#!/usr/bin/env swift
import AppKit
import CoreGraphics
import Foundation

let outDir = URL(fileURLWithPath: CommandLine.arguments.count > 1 ? CommandLine.arguments[1] : "icons", isDirectory: true)
try FileManager.default.createDirectory(at: outDir, withIntermediateDirectories: true)

func renderTabZenIcon(size: Int) -> Data {
    let s = CGFloat(size)
    let colorSpace = CGColorSpaceCreateDeviceRGB()
    guard let ctx = CGContext(
        data: nil, width: size, height: size, bitsPerComponent: 8, bytesPerRow: 0,
        space: colorSpace, bitmapInfo: CGImageAlphaInfo.premultipliedLast.rawValue
    ) else { fatalError("CGContext failed") }

    let rect = CGRect(x: s * 0.06, y: s * 0.06, width: s * 0.88, height: s * 0.88)
    let r = rect.width * 0.24
    let bg = CGPath(roundedRect: rect, cornerWidth: r, cornerHeight: r, transform: nil)

    ctx.saveGState()
    ctx.addPath(bg)
    ctx.clip()

    let colors = [
        CGColor(red: 0.09, green: 0.114, blue: 0.165, alpha: 1),
        CGColor(red: 0.035, green: 0.045, blue: 0.070, alpha: 1)
    ] as CFArray
    if let g = CGGradient(colorsSpace: colorSpace, colors: colors, locations: [0, 1]) {
        ctx.drawLinearGradient(g, start: CGPoint(x: s * 0.5, y: rect.maxY), end: CGPoint(x: s * 0.5, y: rect.minY), options: [])
    }

    // Stacked tab pills (top cyan active tab + 2 clean stacked tabs below)
    let left = rect.minX + rect.width * 0.18
    let fullW = rect.width * 0.64
    let barH = max(2.0, rect.height * 0.13)
    let barR = barH * 0.45

    let bars: [(yFrac: CGFloat, wFrac: CGFloat, color: CGColor)] = [
        (0.64, 0.52, CGColor(red: 0.0, green: 0.898, blue: 1.0, alpha: 1.0)),
        (0.43, 0.82, CGColor(red: 0.62, green: 0.72, blue: 0.90, alpha: 0.75)),
        (0.22, 1.00, CGColor(red: 0.42, green: 0.50, blue: 0.66, alpha: 0.48))
    ]

    for bar in bars {
        let barRect = CGRect(x: left, y: rect.minY + rect.height * bar.yFrac, width: fullW * bar.wFrac, height: barH)
        let path = CGPath(roundedRect: barRect, cornerWidth: barR, cornerHeight: barR, transform: nil)
        ctx.addPath(path)
        ctx.setFillColor(bar.color)
        ctx.fillPath()
    }

    ctx.addPath(bg)
    ctx.setLineWidth(max(1, s * 0.02))
    ctx.setStrokeColor(CGColor(red: 1, green: 1, blue: 1, alpha: 0.14))
    ctx.strokePath()
    ctx.restoreGState()

    let rep = NSBitmapImageRep(cgImage: ctx.makeImage()!)
    return rep.representation(using: .png, properties: [:])!
}

for size in [16, 48, 128] {
    try renderTabZenIcon(size: size).write(to: outDir.appendingPathComponent("icon-\(size).png"))
}

