# deduper

一个快速的行去重工具：读取指定文件，按行去重，保留每一行最后一次出现的位置，并按最后出现位置的顺序输出到标准输出。处理时会忽略行尾的 `\r`，因此可兼容 CRLF 换行。

## 用法

运行 `main.ts` 并传入待处理文件的路径：

```bash
main.ts <input-file>
```

去重结果会逐行写入标准输出，可重定向到文件保存。

## make.fun 悬赏

本项目对应 make.fun 悬赏：[Last-line deduper (fastest, Node)](https://make.fun/bounty/u-hazel-marten-61-8892-last-line-deduper-fastest-node-36dbe133)
