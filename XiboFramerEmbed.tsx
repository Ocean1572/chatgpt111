import * as React from "react"
import { addPropertyControls, ControlType } from "framer"

/**
 * 西博造物 Framer Embed 组件
 *
 * 用法
 * 1. 在 Framer 的 Assets 面板创建 Code Component
 * 2. 将本文件内容粘贴进去
 * 3. 把组件拖到页面，宽度设为 Fill，页面高度建议设置为 2800px
 *
 * 该方案会保留现有网站的全部交互，因为 Framer 负责页面外层，
 * 现有网站负责内部内容和功能。
 *
 * @framerSupportedLayoutWidth any
 * @framerSupportedLayoutHeight any
 */

const DEFAULT_URL = "https://xibo-changan-journey.abalone-value.workers.dev/"

export default function XiboFramerEmbed(props) {
    const {
        url = DEFAULT_URL,
        minHeight = 2800,
        background = "#f2e6d7",
    } = props

    return (
        <div
            style={{
                width: "100%",
                height: "100%",
                minHeight,
                overflow: "hidden",
                background,
            }}
        >
            <iframe
                title="西博造物｜把博物馆带回日常"
                src={url}
                loading="eager"
                allow="clipboard-write"
                style={{
                    width: "100%",
                    height: "100%",
                    minHeight,
                    display: "block",
                    border: 0,
                    background,
                }}
            />
        </div>
    )
}

XiboFramerEmbed.defaultProps = {
    url: DEFAULT_URL,
    minHeight: 2800,
    background: "#f2e6d7",
}

addPropertyControls(XiboFramerEmbed, {
    url: {
        type: ControlType.String,
        title: "页面地址",
        defaultValue: DEFAULT_URL,
    },
    minHeight: {
        type: ControlType.Number,
        title: "最小高度",
        defaultValue: 2800,
        min: 800,
        max: 6000,
        step: 50,
        unit: "px",
    },
    background: {
        type: ControlType.Color,
        title: "背景色",
        defaultValue: "#f2e6d7",
    },
})
