import resolve from 'rollup-plugin-node-resolve';
import commonjs from 'rollup-plugin-commonjs';
import typescript from '@rollup/plugin-typescript';
import postcss from 'rollup-plugin-postcss';
import {terser} from 'rollup-plugin-terser';

// Independent graphs guarantee that the client /map bundle never includes /data.
const entry=(name,css=false,client=false)=>({
    input:`src/${name}.ts`,
    output: [
        {file:`dist/${name}.js`,format:'cjs',sourcemap:true,...(client?{banner:'"use client";'}:{})},
        {file:`dist/${name}.esm.mjs`,format:'esm',sourcemap:true,...(client?{banner:'"use client";'}:{})},
    ],
    plugins:[resolve(),commonjs(),...(css?[postcss({extract:true})]:[]),typescript(),terser({numWorkers:1,compress:{directives:false}})],
    external:['react','react-dom'],
});
export default [entry('index',true),entry('map',true,true),entry('data')];
