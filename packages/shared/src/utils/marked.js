import DOMPurify from "dompurify";
import { marked } from "marked";
/**
 * markdown转html
 * @param value markdown字符串
 * @param aHref 是否替换a标签(布尔值)
 */

export  function markCode(value, aHref) {
  if (!value) return ''
  
  // 预处理：将字符串中的 \\n (字面量) 转换为实际的换行符 \n
  if (typeof value === 'string') {
    value = value.replace(/\\n/g, '\n');
  }
  
  // 配置marked选项
  marked.setOptions({
    breaks: true,  // 转换 \n 为 <br>
    gfm: true,     // 启用GitHub Flavored Markdown
    pedantic: false,
    tables: true,
    sanitize: false,
    smartLists: true,
    smartypants: false,
    xhtml: false,
  });
  
  // 渲染markdown
  let html = marked(value);
  
  // 如果需要处理链接
  if (aHref) {
    // 使用正则表达式添加target="_blank"属性到所有链接
    html = html.replace(/<a href="/g, '<a target="_blank" rel="nofollow" href="');
  }
  
  // 使用DOMPurify清理HTML，防止XSS攻击
  return DOMPurify.sanitize(html);
}

/**
 * 转latex语法
 * @param html markdown内容
 */
export  function renderMathInHtml(html) {
  // console.log(html);
  const katex = require("katex");
  require("katex/contrib/mhchem");
  // 使用正则表达式匹配美元符号包裹的公式
  let dollarDelimitedMath = html.match(/\$(.*?)\$/g);

  if (dollarDelimitedMath) {
    dollarDelimitedMath.forEach((math) => {
      try {
        // 去除美元符号
        let formula = math.slice(1, -1);
        // 去除其它特殊符号
        formula = formula.replaceAll("&nbsp;", "");
        formula = formula.replaceAll("&gt;", ">");
        formula = formula.replaceAll("&lt;", "<");
        formula = formula.replaceAll("<em>", "_");
        formula = formula.replaceAll("</em>", "_");
        formula = formula.replaceAll("‖", "||");
        // 使用katex.renderToString渲染公式
        const renderedFormula = katex.renderToString(formula);
        // 将原始HTML中的公式替换为已渲染的公式
        html = html.replace(
          new RegExp(math.replace(/[-/\\^$*+?.()|[\]{}]/g, "\\$&"), "g"),
          renderedFormula
        );
      } catch (error) {
        console.log(error);
        math = math.replaceAll("&nbsp;", " ");
        math = math.replaceAll("&gt;", ">");
        math = math.replaceAll("&lt;", "<");
        math = math.replaceAll("<em>", "_");
        math = math.replaceAll("</em>", "_");
        math = math.replaceAll("‖", "||");

        html = html.replace(math, math);
      }
    });
  }

  return html;
}