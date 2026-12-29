import next from 'eslint-config-next/core-web-vitals';
export default [...next,{ignores:['.next/**','out/**','next-env.d.ts','public/**','playwright-report/**','test-results/**']},{rules:{'react-hooks/set-state-in-effect':'off','react-hooks/purity':'off','@next/next/no-img-element':'off'}}];
