# 管理端静态产物镜像（projects/admin）
#
# 注：学生端是**独立镜像**（Dockerfile.student），部署在另一个域名；两个镜像都用根路径 `/`，
# 互不共享 nginx 配置里的任何子路径。产物需先构建：`yarn build`（或 `yarn build:all`）。
FROM nginx:alpine

ENV TZ=Asia/Shanghai
RUN apk add --no-cache tzdata \
  && ln -sf /usr/share/zoneinfo/Asia/Shanghai /etc/localtime \
  # 清掉 nginx 自带的示例页面，避免残留文件被误访问
  && rm -rf /usr/share/nginx/html/*

# 注意：默认的 /etc/nginx/conf.d/default.conf 里已有一个监听 80 的 server，
# 这里用整份 nginx.conf 覆盖，default.conf 不再被 include，因此不会冲突
COPY nginx.conf /etc/nginx/nginx.conf
COPY dist/admin/browser /usr/share/nginx/html

EXPOSE 80

HEALTHCHECK --interval=30s --timeout=3s --retries=3 \
  CMD wget -qO- http://127.0.0.1/ > /dev/null 2>&1 || exit 1
