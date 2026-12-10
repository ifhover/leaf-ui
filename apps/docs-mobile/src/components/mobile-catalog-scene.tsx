import { withBase } from '@rspress/core/runtime';
import { Link } from '@rspress/core/theme-original';
import { ChevronRight } from 'lucide-react';
import { MOBILE_COMPONENT_GROUPS, MOBILE_COMPONENTS } from '../demos/registry';
import { MOBILE_TEMPLATES } from '../templates/registry';
import './mobile-catalog-scene.scss';

/**
 * 仿 Vant 移动预览首页：在「介绍」页的右侧手机容器内展示全部组件分级索引，
 * 点击任意组件即可跳转到对应文档页并切换真机场景。
 */
export function MobileCatalogScene() {
  return (
    <div className="leaf-m-catalog">
      <div className="leaf-m-catalog__header">
        <div className="leaf-m-catalog__brand">
          <img src={withBase('/leaf.svg')} width={28} height={28} alt="" data-no-zoom />
          <span className="leaf-m-catalog__name">Leaf UI Mobile</span>
        </div>
        <p className="leaf-m-catalog__desc">
          轻量、触控优先且搭载渐进高斯模糊遮罩的 React 移动端组件库
        </p>
      </div>

      <div className="leaf-m-catalog__groups">
        {MOBILE_COMPONENT_GROUPS.map((group) => {
          const items = MOBILE_COMPONENTS.filter((entry) => entry.group === group.id);
          return (
            <section key={group.id} className="leaf-m-catalog__group">
              <h3 className="leaf-m-catalog__group-title">{group.label}</h3>
              <div className="leaf-m-catalog__list">
                {items.map((item) => (
                  <Link key={item.id} href={item.path} className="leaf-m-catalog__item">
                    <span className="leaf-m-catalog__item-title">{item.title}</span>
                    <ChevronRight
                      size={16}
                      strokeWidth={1.8}
                      className="leaf-m-catalog__item-arrow"
                      aria-hidden="true"
                    />
                  </Link>
                ))}
              </div>
            </section>
          );
        })}

        <section className="leaf-m-catalog__group">
          <h3 className="leaf-m-catalog__group-title">页面模板</h3>
          <div className="leaf-m-catalog__list">
            {MOBILE_TEMPLATES.map((tpl) => (
              <Link key={tpl.id} href={tpl.path} className="leaf-m-catalog__item">
                <span className="leaf-m-catalog__item-title">{tpl.title}</span>
                <ChevronRight
                  size={16}
                  strokeWidth={1.8}
                  className="leaf-m-catalog__item-arrow"
                  aria-hidden="true"
                />
              </Link>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
