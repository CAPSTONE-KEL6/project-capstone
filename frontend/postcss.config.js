import postcssGlobalData from '@csstools/postcss-global-data';
import postcssCustomMedia from 'postcss-custom-media';

// Breakpoint ditulis sekali di token, lalu dipakai di semua file CSS lewat @custom-media.
export default {
  plugins: [
    postcssGlobalData({ files: ['src/design-system/tokens/breakpoints.css'] }),
    postcssCustomMedia(),
  ],
};
