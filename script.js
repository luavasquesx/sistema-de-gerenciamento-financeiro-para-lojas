let produtos = JSON.parse(localStorage.getItem('produtos')) || [];
let carrinho = [];
let vendas = JSON.parse(localStorage.getItem('vendas')) || [];

document.getElementById('data-atual').innerText = new Date().toLocaleDateString('pt-BR');

function formatarMoeda(valor) {
  return valor.toLocaleString('pt-BR', {
    style: 'currency',
    currency: 'BRL'
  });
}

function entrar() {
  document.getElementById('inicio').style.display = 'none';
  document.getElementById('sistema').style.display = 'block';
  renderProdutos();
}

function mostrar(id) {
  ['cadastro', 'estoque', 'fechamento'].forEach(secao => {
    document.getElementById(secao).classList.add('hidden');
  });

  document.getElementById(id).classList.remove('hidden');

  if (id === 'estoque') renderProdutos();
  if (id === 'fechamento') renderCarrinho();
}

function adicionarProduto() {
  const nome = document.getElementById('nome').value.trim();
  const compra = parseFloat(document.getElementById('compra').value);
  const venda = parseFloat(document.getElementById('venda').value);
  const qtd = parseInt(document.getElementById('quantidade').value);

  if (!nome || isNaN(compra) || isNaN(venda) || isNaN(qtd)) {
    alert('Preencha todos os campos corretamente!');
    return;
  }

  if (compra < 0 || venda < 0 || qtd < 0) {
    alert('Os valores não podem ser negativos!');
    return;
  }

  produtos.push({
    nome,
    compra,
    venda,
    qtd
  });

  salvarDados();
  renderProdutos();

  document.getElementById('nome').value = '';
  document.getElementById('compra').value = '';
  document.getElementById('venda').value = '';
  document.getElementById('quantidade').value = '';

  mostrar('estoque');
}

function renderProdutos() {
  const tbody = document.getElementById('listaProdutos');
  tbody.innerHTML = '';

  if (produtos.length === 0) {
    tbody.innerHTML = `
      <tr>
        <td colspan="5">Nenhum produto cadastrado.</td>
      </tr>
    `;
    return;
  }

  produtos.forEach((p, i) => {
    const lucro = p.venda - p.compra;
    const margem = p.venda > 0 ? ((lucro / p.venda) * 100).toFixed(1) : '0.0';

    tbody.innerHTML += `
      <tr>
        <td>${p.nome}</td>
        <td>${p.qtd}</td>
        <td>
          Venda: ${formatarMoeda(p.venda)}<br>
          <small>Compra: ${formatarMoeda(p.compra)}</small>
        </td>
        <td style="color:${lucro > 0 ? '#00e676' : '#e53935'}">
          ${formatarMoeda(lucro)}<br>
          <small>${margem}%</small>
        </td>
        <td>
          <div class="acoes-flex">
            <button class="btn-add" onclick="adicionarAoCarrinho(${i})">Vender ➕</button>
            <button class="btn-edit" onclick="editarEstoque(${i})">Qtd ✏️</button>
            <button class="btn-edit" onclick="editarPrecos(${i})">💰</button>
            <button class="btn-del" onclick="excluirProduto(${i})">🗑</button>
          </div>
        </td>
      </tr>
    `;
  });
}

function editarEstoque(i) {
  const novaQtd = prompt('Novo estoque:', produtos[i].qtd);

  if (novaQtd === null) return;

  const quantidade = parseInt(novaQtd);

  if (isNaN(quantidade) || quantidade < 0) {
    alert('Digite uma quantidade válida.');
    return;
  }

  produtos[i].qtd = quantidade;
  salvarDados();
  renderProdutos();
}

function editarPrecos(i) {
  const produto = produtos[i];

  const novoCompra = prompt('Preço de compra:', produto.compra);
  if (novoCompra === null) return;

  const novoVenda = prompt('Preço de venda:', produto.venda);
  if (novoVenda === null) return;

  const compra = parseFloat(novoCompra);
  const venda = parseFloat(novoVenda);

  if (isNaN(compra) || isNaN(venda) || compra < 0 || venda < 0) {
    alert('Digite preços válidos.');
    return;
  }

  produto.compra = compra;
  produto.venda = venda;

  salvarDados();
  renderProdutos();
}

function adicionarAoCarrinho(i) {
  if (produtos[i].qtd <= 0) {
    alert('Produto sem estoque!');
    return;
  }

  const item = carrinho.find(c => c.nome === produtos[i].nome);

  if (item) {
    item.qtdVenda++;
  } else {
    carrinho.push({
      nome: produtos[i].nome,
      compra: produtos[i].compra,
      venda: produtos[i].venda,
      qtdVenda: 1
    });
  }

  produtos[i].qtd--;

  salvarDados();
  renderProdutos();
  renderCarrinho();

  mostrar('fechamento');
}

function renderCarrinho() {
  let total = 0;
  const tbody = document.getElementById('listaCarrinho');
  tbody.innerHTML = '';

  if (carrinho.length === 0) {
    tbody.innerHTML = `
      <tr>
        <td colspan="4">Carrinho vazio.</td>
      </tr>
    `;

    document.getElementById('totalVenda').innerText = 'Total: R$ 0,00';
    return;
  }

  carrinho.forEach((item, i) => {
    const subtotal = item.qtdVenda * item.venda;
    total += subtotal;

    tbody.innerHTML += `
      <tr>
        <td>${item.nome}</td>
        <td>
          <div class="qtd-control">
            <button class="btn-qtd" onclick="alterarQtd(${i}, -1)">-</button>
            ${item.qtdVenda}
            <button class="btn-qtd" onclick="alterarQtd(${i}, 1)">+</button>
          </div>
        </td>
        <td>${formatarMoeda(subtotal)}</td>
        <td>
          <button class="btn-del" onclick="removerItem(${i})">❌</button>
        </td>
      </tr>
    `;
  });

  document.getElementById('totalVenda').innerText = `Total: ${formatarMoeda(total)}`;
}

function alterarQtd(i, valor) {
  const item = carrinho[i];
  const produto = produtos.find(p => p.nome === item.nome);

  if (!produto) return;

  if (valor === 1) {
    if (produto.qtd <= 0) {
      alert('Sem mais estoque disponível.');
      return;
    }

    item.qtdVenda++;
    produto.qtd--;
  }

  if (valor === -1) {
    if (item.qtdVenda > 1) {
      item.qtdVenda--;
      produto.qtd++;
    }
  }

  salvarDados();
  renderCarrinho();
  renderProdutos();
}

function removerItem(i) {
  const item = carrinho[i];
  const produto = produtos.find(p => p.nome === item.nome);

  if (produto) {
    produto.qtd += item.qtdVenda;
  }

  carrinho.splice(i, 1);

  salvarDados();
  renderCarrinho();
  renderProdutos();
}

function finalizarVenda() {
  if (carrinho.length === 0) {
    alert('O carrinho está vazio.');
    return;
  }

  let total = 0;
  let custo = 0;
  const itens = [];

  carrinho.forEach(item => {
    const subtotal = item.qtdVenda * item.venda;

    total += subtotal;
    custo += item.qtdVenda * item.compra;

    itens.push({
      nome: item.nome,
      qtd: item.qtdVenda,
      subtotal
    });
  });

  const lucro = total - custo;

  vendas.push({
    data: new Date().toLocaleDateString('pt-BR'),
    total,
    custo,
    lucro,
    itens
  });

  localStorage.setItem('vendas', JSON.stringify(vendas));

  let html = '';

  itens.forEach(item => {
    html += `
      <div class="linha-nota">
        <span>${item.qtd}x ${item.nome}</span>
        <span>${formatarMoeda(item.subtotal)}</span>
      </div>
    `;
  });

  document.getElementById('conteudoNota').innerHTML = `
    <h3>BOM GOLE</h3>
    ${html}
    <hr>
    <div class="linha-nota">
      <strong>Total:</strong>
      <strong>${formatarMoeda(total)}</strong>
    </div>
    <div class="lucro-destaque">Lucro: ${formatarMoeda(lucro)}</div>
    <button class="btn-imprimir" onclick="imprimirCupom(${vendas.length - 1})">🖨 IMPRIMIR</button>
    <button class="btn-imprimir" onclick="fecharNota()">FECHAR</button>
  `;

  document.getElementById('modalNota').style.display = 'block';

  carrinho = [];
  salvarDados();
  renderProdutos();
  renderCarrinho();
}

function imprimirCupom(i) {
  const venda = vendas[i];

  let texto = `BOM GOLE\n`;
  texto += `----------------\n`;

  venda.itens.forEach(item => {
    texto += `${item.qtd}x ${item.nome}\n`;
    texto += `${formatarMoeda(item.subtotal)}\n`;
  });

  texto += `\nTOTAL: ${formatarMoeda(venda.total)}\n`;
  texto += `LUCRO: ${formatarMoeda(venda.lucro)}\n`;
  texto += `${venda.data}`;

  const janela = window.open('', '', 'width=300,height=600');
  janela.document.write(`<pre>${texto}</pre>`);
  janela.print();
  janela.close();
}

function imprimirFechamento() {
  const hoje = new Date().toLocaleDateString('pt-BR');

  let total = 0;
  let custo = 0;
  let lucro = 0;

  vendas.forEach(venda => {
    if (venda.data === hoje) {
      total += venda.total;
      custo += venda.custo;
      lucro += venda.lucro;
    }
  });

  let texto = `FECHAMENTO DO DIA\n`;
  texto += `${hoje}\n`;
  texto += `----------------\n`;
  texto += `TOTAL: ${formatarMoeda(total)}\n`;
  texto += `CUSTO: ${formatarMoeda(custo)}\n`;
  texto += `LUCRO: ${formatarMoeda(lucro)}`;

  const janela = window.open('', '', 'width=300,height=600');
  janela.document.write(`<pre>${texto}</pre>`);
  janela.print();
  janela.close();
}

function fecharNota() {
  document.getElementById('modalNota').style.display = 'none';
  mostrar('estoque');
}

function salvarDados() {
  localStorage.setItem('produtos', JSON.stringify(produtos));
}

function excluirProduto(i) {
  const confirmar = confirm('Deseja realmente excluir este produto?');

  if (confirmar) {
    produtos.splice(i, 1);
    salvarDados();
    renderProdutos();
  }
}