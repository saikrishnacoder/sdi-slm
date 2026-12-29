import Papa from 'papaparse';
export async function tabular(file:File):Promise<Record<string,string>[]>{
 if(/\.xlsx?$/i.test(file.name)){const x=await import('xlsx'),book=x.read(await file.arrayBuffer(),{type:'array'});return x.utils.sheet_to_json(book.Sheets[book.SheetNames[0]],{raw:false,defval:''})}
 const parsed=Papa.parse<Record<string,string>>((await file.text()).replace(/^\uFEFF/,''),{header:true,skipEmptyLines:'greedy',transformHeader:k=>k.trim()});if(parsed.errors.length)throw Error(parsed.errors[0].message);return parsed.data
}
export function safeCsv(rows:unknown[][]){return Papa.unparse(rows,{escapeFormulae:true})}
export function numeric(value:unknown,field:string,allowBlank=false){if(value===undefined||String(value).trim()===''){if(allowBlank)return null;throw Error('Enter a value for '+field)}const n=Number(value);if(!Number.isFinite(n)||n<0)throw Error(field+' must be a nonnegative number.');return n}
