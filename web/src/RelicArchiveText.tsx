import ArchiveKeywords from './ArchiveKeywords';

export function archiveBody(text:string,name:string){
  const firstBreak=text.indexOf('\n');
  if(firstBreak<0)return text;
  const firstLine=text.slice(0,firstBreak).trim();
  const baseName=name.replace(/（[^）]+）$/,'');
  return firstLine===name||firstLine===baseName
    ?text.slice(firstBreak+1).replace(/^(?:[ \t]*\r?\n)+/,'')
    :text;
}

export function RelicArchiveText({text}:{text:string}){
  const keywordLine=text.match(/\r?\n关键词[：:]([^\r\n]*)\s*$/);
  if(!keywordLine)return <>{text}</>;

  const introduction=text.slice(0,keywordLine.index);
  const keywords=keywordLine[1].trim().replace(/\s+/g,' ');
  return <><ArchiveKeywords text={introduction} keywords={keywords}/>{keywordLine[0]}</>;
}
