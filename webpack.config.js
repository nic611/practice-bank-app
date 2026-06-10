const path = require("path");
const HtmlWebpackPlugin = require("html-webpack-plugin");
const MiniCssExtractPlugin = require("mini-css-extract-plugin");

module.exports = (env, argv) => {
  const isProduction = argv.mode === "production";

  return {
    entry: ["./src/polyfills.js", "./src/index.js"],
    output: {
      path: path.resolve(__dirname, "dist"),
      filename: isProduction ? "[name].[contenthash:8].js" : "[name].js",
      publicPath: "/",
      clean: true, // Webpack 5: 自动清理 dist/ (replaces clean-webpack-plugin)
    },
    // Webpack 5: 持久化文件系统缓存 (persistent filesystem cache)
    // 二次构建速度提升 80%+ (rebuild 80%+ faster)
    cache: {
      type: "filesystem",
      buildDependencies: {
        config: [__filename], // config 变更时缓存自动失效 (invalidate on config change)
      },
    },
    devServer: {
      static: path.join(__dirname, "public"),
      port: 3000,
      historyApiFallback: true,
      hot: true,
      open: false,
    },
    module: {
      rules: [
        {
          test: /\.(js|jsx)$/,
          exclude: /node_modules/,
          use: "babel-loader",
        },
        {
          test: /\.css$/,
          use: [isProduction ? MiniCssExtractPlugin.loader : "style-loader", "css-loader"],
        },
        // Webpack 5: Asset Modules 内建处理静态资源 (built-in asset handling)
        // 替代 file-loader / url-loader (replaces file-loader / url-loader)
        {
          test: /\.(png|jpg|gif|svg)$/,
          type: "asset", // <8kb → inline base64, ≥8kb → output file
        },
        {
          test: /\.(woff|woff2|eot|ttf|otf)$/,
          type: "asset/resource", // 总是输出为文件 (always emit as file)
        },
      ],
    },
    resolve: {
      extensions: [".js", ".jsx"],
    },
    plugins: [
      new HtmlWebpackPlugin({
        template: "./public/index.html",
        filename: "index.html",
      }),
      ...(isProduction
        ? [new MiniCssExtractPlugin({ filename: "[name].[contenthash:8].css" })]
        : []),
    ],
    devtool: isProduction ? "source-map" : "eval-cheap-module-source-map",
  };
};
