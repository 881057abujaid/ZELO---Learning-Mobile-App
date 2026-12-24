import { useMemo, useState } from "react";

import {
    StyleSheet,
    Text,
    View,
} from "react-native";

import { WebView } from "react-native-webview";

import {
    colors,
    radius,
    spacing,
    typography,
} from "../../theme";

interface HtmlCssPreviewProps {
    html: string;
    css?: string;
    height?: number;
}

const PREVIEW_ORIGIN = "https://preview.zelo.invalid";

const CONTENT_SECURITY_POLICY = [
    "default-src 'none'",
    "script-src 'none'",
    "style-src 'unsafe-inline'",
    "img-src data:",
    "font-src data:",
    "connect-src 'none'",
    "frame-src 'none'",
    "object-src 'none'",
    "media-src 'none'",
    "form-action 'none'",
    "base-uri 'none'",
].join("; ");

function escapeStyleContent(css: string): string {
    return css.replace(/<\/style/gi, "<\\/style");
}

function buildPreviewDocument(
    html: string,
    css: string,
): string {
    const safeCss = escapeStyleContent(css);

    return `
        <!DOCTYPE html>
        <html lang="en">
            <head>
                <meta charset="UTF-8" />

                <meta
                    name="viewport"
                    content="width=device-width, initial-scale=1"
                />

                <meta
                    http-equiv="Content-Security-Policy"
                    content="${CONTENT_SECURITY_POLICY}"
                />

                <style>
                    * {
                        box-sizing: border-box;
                    }

                    html {
                        color-scheme: light;
                    }

                    body {
                        margin: 0;
                        padding: 16px;
                        font-family: Arial, sans-serif;
                        overflow-wrap: anywhere;
                    }

                    ${safeCss}
                </style>
            </head>

            <body>
                ${html}
            </body>
        </html>
    `;
}

interface PreviewWebViewProps {
    document: string;
}

function PreviewWebView({
    document,
}: PreviewWebViewProps) {
    const [hasError, setHasError] = useState(false);

    const source = useMemo(
        () => ({
            html: document,
            baseUrl: `${PREVIEW_ORIGIN}/`,
        }),
        [document],
    );

    const handleNavigation = (
        request: { url: string },
    ): boolean => {
        const { url } = request;

        return (
            url === "about:blank" ||
            url === PREVIEW_ORIGIN ||
            url.startsWith(`${PREVIEW_ORIGIN}/`)
        );
    };

    if (hasError) {
        return (
            <View style={styles.errorContainer}>
                <Text style={styles.errorTitle}>
                    Preview unavailable
                </Text>

                <Text style={styles.errorMessage}>
                    Something went wrong while rendering
                    your webpage.
                </Text>
            </View>
        );
    }

    return (
        <WebView
            source={source}
            originWhitelist={["*"]}
            onShouldStartLoadWithRequest={handleNavigation}
            onError={() => setHasError(true)}
            javaScriptEnabled={false}
            javaScriptCanOpenWindowsAutomatically={false}
            domStorageEnabled={false}
            allowFileAccess={false}
            allowFileAccessFromFileURLs={false}
            allowUniversalAccessFromFileURLs={false}
            mixedContentMode="never"
            thirdPartyCookiesEnabled={false}
            setSupportMultipleWindows={false}
            allowsLinkPreview={false}
            nestedScrollEnabled={true}
            scrollEnabled
            style={styles.webView}
        />
    );
}

export function HtmlCssPreview({
    html,
    css = "",
    height = 360,
}: HtmlCssPreviewProps) {
    const document = useMemo(
        () => buildPreviewDocument(html, css),
        [html, css],
    );

    return (
        <View
            style={[styles.container, { height }]}
            accessible
            accessibilityLabel="HTML and CSS preview"
        >
            <PreviewWebView
                key={document}
                document={document}
            />
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        width: "100%",
        overflow: "hidden",
        borderWidth: 1,
        borderColor: colors.borderStrong,
        borderRadius: radius.lg,
        backgroundColor: colors.surface,
    },

    webView: {
        flex: 1,
        backgroundColor: colors.surface,
    },

    errorContainer: {
        flex: 1,
        padding: spacing.lg,
        alignItems: "center",
        justifyContent: "center",
        gap: spacing.sm,
    },

    errorTitle: {
        color: colors.textPrimary,
        fontFamily: typography.family.bodyBold,
        fontSize: typography.size.md,
    },

    errorMessage: {
        color: colors.textSecondary,
        fontFamily: typography.family.body,
        fontSize: typography.size.sm,
        textAlign: "center",
    },
});
