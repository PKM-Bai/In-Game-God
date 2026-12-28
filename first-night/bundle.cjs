// Build an offline copy from the game exports only. Runs with plain Node.js.
const fs = require('node:fs');
const path = require('node:path');
const base = __dirname;
const read = name => fs.readFileSync(path.join(base,name),'utf8');
const files = {};
for(const [folder,ext,mime] of [['art','.webp','image/webp'],['sound','.mp3','audio/mpeg']]){
  for(const name of fs.readdirSync(path.join(base,folder)).sort()){
    if(!name.endsWith(ext))continue;
    const file = folder+'/'+name;
    const bytes = fs.readFileSync(path.join(base,file));
    if(bytes.length < 1024 || bytes.subarray(0,8).toString()==='version '){
      throw new Error('缺少运行资源，请先运行 git lfs pull。'+file);
    }
    files[file]='data:'+mime+';base64,'+bytes.toString('base64');
  }
}
const js=name=>read(name).replace(/<\/script/gi,'<\\/script');
const result = read('index.html')
  .replace(/ *<link rel="preload".*\n/,'')
  .replace('<link rel="stylesheet" href="night.css">',()=>'<style>\n'+read('night.css')+'</style>')
  .replace(/ *<script defer src="(?:story|night).js"><\/script>\s*/g,'')
  .replace('</body>',()=>[
    '<script>globalThis.SIREN_FILES='+JSON.stringify(files)+';</script>',
    '<script>',js('story.js'),'</script>',
    '<script>',js('night.js'),'</script>','</body>'
  ].join('\n'));
fs.mkdirSync(path.join(base,'dist'),{recursive:true});
const file=path.join(base,'dist','塞壬小镇-宾馆首夜.html');
fs.writeFileSync(file,result);
console.log(file,Object.keys(files).length+' 个资源',fs.statSync(file).size+' 字节');
