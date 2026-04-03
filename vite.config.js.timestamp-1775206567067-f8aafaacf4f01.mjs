// vite.config.js
import { defineConfig } from "file:///sessions/dazzling-inspiring-sagan/mnt/rozper-sitemap-dashboard/node_modules/vite/dist/node/index.js";
import react from "file:///sessions/dazzling-inspiring-sagan/mnt/rozper-sitemap-dashboard/node_modules/@vitejs/plugin-react/dist/index.js";
var vite_config_default = defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      "/wp-json": {
        target: "https://www.rozper.com",
        changeOrigin: true,
        secure: false,
        // Ensure Authorization and other headers are forwarded as-is
        configure: (proxy) => {
          proxy.on("proxyReq", (proxyReq, req) => {
            const auth = req.headers["authorization"];
            if (auth) proxyReq.setHeader("Authorization", auth);
          });
        }
      }
    }
  }
});
export {
  vite_config_default as default
};
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsidml0ZS5jb25maWcuanMiXSwKICAic291cmNlc0NvbnRlbnQiOiBbImNvbnN0IF9fdml0ZV9pbmplY3RlZF9vcmlnaW5hbF9kaXJuYW1lID0gXCIvc2Vzc2lvbnMvZGF6emxpbmctaW5zcGlyaW5nLXNhZ2FuL21udC9yb3pwZXItc2l0ZW1hcC1kYXNoYm9hcmRcIjtjb25zdCBfX3ZpdGVfaW5qZWN0ZWRfb3JpZ2luYWxfZmlsZW5hbWUgPSBcIi9zZXNzaW9ucy9kYXp6bGluZy1pbnNwaXJpbmctc2FnYW4vbW50L3JvenBlci1zaXRlbWFwLWRhc2hib2FyZC92aXRlLmNvbmZpZy5qc1wiO2NvbnN0IF9fdml0ZV9pbmplY3RlZF9vcmlnaW5hbF9pbXBvcnRfbWV0YV91cmwgPSBcImZpbGU6Ly8vc2Vzc2lvbnMvZGF6emxpbmctaW5zcGlyaW5nLXNhZ2FuL21udC9yb3pwZXItc2l0ZW1hcC1kYXNoYm9hcmQvdml0ZS5jb25maWcuanNcIjtpbXBvcnQgeyBkZWZpbmVDb25maWcgfSBmcm9tICd2aXRlJ1xuaW1wb3J0IHJlYWN0IGZyb20gJ0B2aXRlanMvcGx1Z2luLXJlYWN0J1xuXG5leHBvcnQgZGVmYXVsdCBkZWZpbmVDb25maWcoe1xuICBwbHVnaW5zOiBbcmVhY3QoKV0sXG4gIHNlcnZlcjoge1xuICAgIHByb3h5OiB7XG4gICAgICAnL3dwLWpzb24nOiB7XG4gICAgICAgIHRhcmdldDogJ2h0dHBzOi8vd3d3LnJvenBlci5jb20nLFxuICAgICAgICBjaGFuZ2VPcmlnaW46IHRydWUsXG4gICAgICAgIHNlY3VyZTogZmFsc2UsXG4gICAgICAgIC8vIEVuc3VyZSBBdXRob3JpemF0aW9uIGFuZCBvdGhlciBoZWFkZXJzIGFyZSBmb3J3YXJkZWQgYXMtaXNcbiAgICAgICAgY29uZmlndXJlOiAocHJveHkpID0+IHtcbiAgICAgICAgICBwcm94eS5vbigncHJveHlSZXEnLCAocHJveHlSZXEsIHJlcSkgPT4ge1xuICAgICAgICAgICAgLy8gQ29weSBBdXRob3JpemF0aW9uIGhlYWRlciBleHBsaWNpdGx5XG4gICAgICAgICAgICBjb25zdCBhdXRoID0gcmVxLmhlYWRlcnNbJ2F1dGhvcml6YXRpb24nXVxuICAgICAgICAgICAgaWYgKGF1dGgpIHByb3h5UmVxLnNldEhlYWRlcignQXV0aG9yaXphdGlvbicsIGF1dGgpXG4gICAgICAgICAgfSlcbiAgICAgICAgfSxcbiAgICAgIH0sXG4gICAgfSxcbiAgfSxcbn0pXG4iXSwKICAibWFwcGluZ3MiOiAiO0FBQStXLFNBQVMsb0JBQW9CO0FBQzVZLE9BQU8sV0FBVztBQUVsQixJQUFPLHNCQUFRLGFBQWE7QUFBQSxFQUMxQixTQUFTLENBQUMsTUFBTSxDQUFDO0FBQUEsRUFDakIsUUFBUTtBQUFBLElBQ04sT0FBTztBQUFBLE1BQ0wsWUFBWTtBQUFBLFFBQ1YsUUFBUTtBQUFBLFFBQ1IsY0FBYztBQUFBLFFBQ2QsUUFBUTtBQUFBO0FBQUEsUUFFUixXQUFXLENBQUMsVUFBVTtBQUNwQixnQkFBTSxHQUFHLFlBQVksQ0FBQyxVQUFVLFFBQVE7QUFFdEMsa0JBQU0sT0FBTyxJQUFJLFFBQVEsZUFBZTtBQUN4QyxnQkFBSSxLQUFNLFVBQVMsVUFBVSxpQkFBaUIsSUFBSTtBQUFBLFVBQ3BELENBQUM7QUFBQSxRQUNIO0FBQUEsTUFDRjtBQUFBLElBQ0Y7QUFBQSxFQUNGO0FBQ0YsQ0FBQzsiLAogICJuYW1lcyI6IFtdCn0K
