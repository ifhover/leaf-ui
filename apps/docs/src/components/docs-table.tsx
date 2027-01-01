import { Table } from '@ifhover/leaf-ui';
import { usePage } from '@rspress/core/runtime';
import { getCustomMDXComponent } from '@rspress/core/theme-original';
import { Children, type ComponentProps, isValidElement, type ReactNode } from 'react';

const { table: MarkdownTable } = getCustomMDXComponent();

function elements(children: ReactNode) {
  return Children.toArray(children).filter(isValidElement<{ children?: ReactNode }>);
}

export function DocsTable(props: ComponentProps<'table'>) {
  const { page } = usePage();
  const isReference = /\/api(?:\/|$)/.test(page.routePath);
  if (!isReference && !props.className?.split(/\s+/).includes('leaf-api-table')) {
    return <MarkdownTable {...props} />;
  }

  // GFM tables have one header row and one body. Keep the original MDX inside each cell.
  const sections = elements(props.children);
  const [head, body] = sections;
  if (sections.length !== 2 || head?.type !== 'thead' || body?.type !== 'tbody') {
    return <MarkdownTable {...props} />;
  }
  const headerRows = elements(head.props.children);
  const headers = elements(headerRows[0]?.props.children);
  const rows = elements(body.props.children).map((row, index) => ({
    key: row.key ?? index,
    cells: elements(row.props.children).map((cell) => cell.props.children),
  }));
  if (
    headerRows.length !== 1 ||
    !headers.length ||
    !rows.length ||
    rows.some((row) => row.cells.length !== headers.length)
  ) {
    return <MarkdownTable {...props} />;
  }

  return (
    <Table
      className="leaf-api-table rp-not-doc"
      id={props.id}
      aria-label={props['aria-label'] ?? page.title}
      size="sm"
      bordered
      pagination={false}
      data={rows}
      rowKey="key"
      columns={headers.map((header, index) => ({
        title: header.props.children,
        dataIndex: ['cells', index],
      }))}
    />
  );
}
