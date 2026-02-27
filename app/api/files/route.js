import { S3Client, ListObjectsV2Command } from "@aws-sdk/client-s3";
import { NextResponse } from "next/server";

const region = process.env.AWS_S3_REGION;
const bucketName = process.env.S3_BUCKET_NAME;
const accessKeyId = process.env.AWS_ACCESS_KEY_ID;
const secretAccessKey = process.env.AWS_SECRET_ACCESS_KEY;

console.table({
    region,
    bucketName,
    accessKeyId,
    secretAccessKey,
})

const s3 = new S3Client({
    region: region,
    credentials: {
        accessKeyId: accessKeyId,
        secretAccessKey: secretAccessKey,
    },
});

export async function GET() {
    // 1. 環境変数のチェック（設定漏れ防止）
    if (!process.env.AWS_ACCESS_KEY_ID || !process.env.S3_BUCKET_NAME) {
        return NextResponse.json(
            { error: "環境変数が設定されていません。.env.localを確認してください。" },
            { status: 500 }
        );
    }

    try {
        const command = new ListObjectsV2Command({
            Bucket: bucketName,
            Prefix: "",
        });

        const response = await s3.send(command);
        const files = response.Contents
            ? response.Contents
                .filter(item => item.Key?.endsWith('.pdf'))
                .map(item => item.Key)
            : [];

        return NextResponse.json(files);
    } catch (error) {
        console.error("S3 Access Error:", error);

        // 2. AWS固有のエラーコードに基づいてメッセージを出し分ける
        let message = error.name;
        if (error.name === "AccessDenied") {
            message = "アクセス拒否：IAMユーザーの権限（s3:ListBucket）を確認してください。";
        } else if (error.name === "NoSuchBucket") {
            message = "バケットが見つかりません：バケット名とリージョンを確認してください。";
        } else if (error.name === "CredentialsError") {
            message = "認証エラー：アクセスキーが正しくありません。";
        }

        return NextResponse.json(
            { error: message, details: error.message },
            { status: 500 }
        );
    }
}