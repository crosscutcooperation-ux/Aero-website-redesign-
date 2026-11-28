"use client";

import { Check, Cloud, Database, Mail, MessageSquareText, PackageCheck, Server } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { services } from "./content";
import { NetworkGlobe } from "./network-globe";
import { between, blend, collectCaptions, span, useScrollSequence } from "./scroll-sequence";
import { ScrambleText } from "./wording-motion";

const captionsAt = [0, .267, .389, .649, .786, .899];

function prepareFilm(stage: HTMLElement) {
  const globe = stage.querySelector<HTMLElement>(".film-globe")!;
  const globeCanvas = globe.querySelector<HTMLCanvasElement>("canvas")!;
  const body = stage.querySelector<HTMLElement>(".service-phone")!;
  const app = stage.querySelector<HTMLElement>(".service-app")!;
  const notice = stage.querySelector<HTMLElement>(".service-notification")!;
  const chat = stage.querySelector<HTMLElement>(".service-chat")!;
  const answer = stage.querySelector<HTMLElement>(".service-answer")!;
  const receipt = stage.querySelector<HTMLElement>(".service-receipt")!;
  const desktop = stage.querySelector<HTMLElement>(".service-computer")!;
  const refresh = stage.querySelector<HTMLElement>(".crm-refresh")!;
  const order = stage.querySelector<HTMLElement>(".crm-incoming")!;
  const server = stage.querySelector<HTMLElement>(".service-server")!;
  const cloud = stage.querySelector<HTMLElement>(".service-cloud")!;
  const captions = collectCaptions(stage, captionsAt);
  const routes = Array.from(stage.querySelectorAll<SVGPathElement>(".cable-live")).map((path) => ({
    path,
    group: path.closest("g")!,
    spark: path.nextElementSibling as SVGCircleElement,
    length: path.getTotalLength(),
  }));

  function alpha(element: HTMLElement, opacity: number) {
    element.style.opacity = opacity.toFixed(4);
    // Visibility also removes fully transparent layers from the paint tree.
    element.style.visibility = opacity > .003 ? "visible" : "hidden";
  }

  function move(element: HTMLElement, x: number, y: number, scale: number, rotation = 0) {
    element.style.transform = `translate(-50%, -50%) translate3d(${x.toFixed(2)}cqw,${y.toFixed(2)}cqh,0) rotate(${rotation.toFixed(2)}deg) scale(${scale.toFixed(4)})`;
  }

  function drawCable(index: number, amount: number, opacity: number) {
    const { path, group, spark, length } = routes[index];
    path.style.strokeDashoffset = String(1 - amount);
    group.style.opacity = String(opacity);
    const point = path.getPointAtLength(length * amount);
    spark.setAttribute("cx", point.x.toFixed(2));
    spark.setAttribute("cy", point.y.toFixed(2));
    spark.style.opacity = amount > .01 && amount < .997 ? String(opacity) : "0";
  }

  return (p: number) => {
    const zoom = blend(p, .075, .315);
    const earthDeparture = blend(p, .192, .313);
    alpha(globe, 1 - earthDeparture);
    globeCanvas.dataset.zoom = zoom.toFixed(4);
    globe.toggleAttribute("data-flowing", p < .313);

    const phoneArrival = blend(p, .201, .315);
    const phoneRoute = blend(p, .54, .666);
    const phoneExit = blend(p, .678, .747);
    alpha(body, phoneArrival * (1 - phoneExit));
    move(body, between(0, -32, phoneRoute), between(5 - 5 * phoneArrival, 3, phoneRoute),
      between(.58 + .42 * phoneArrival, .47, phoneRoute), between(-7 + phoneArrival * 6, -7, phoneRoute));

    const notification = blend(p, .31, .374);
    const openChat = blend(p, .373, .424);
    alpha(app, 1 - openChat);
    alpha(notice, notification * (1 - openChat));
    notice.style.transform = `translateY(${between(-8, 0, notification)}px) scale(${between(.94, 1.055, openChat)})`;
    alpha(chat, openChat);
    const response = blend(p, .423, .466);
    alpha(answer, response);
    answer.style.transform = `translateY(${between(7, 0, response)}px)`;
    alpha(receipt, blend(p, .473, .52));

    const orderTravel = span(p, .569, .681);
    drawCable(0, orderTravel, blend(p, .562, .58) * (1 - blend(p, .694, .76)));
    const monitorArrival = blend(p, .587, .689);
    const settle = blend(p, .681, .752);
    const redesign = blend(p, .747, .853);
    const infra = blend(p, .838, .936);
    alpha(desktop, monitorArrival);
    move(desktop, between(between(18, 0, settle), -26, infra), between(4, 0, monitorArrival),
      between(between(.57 + .43 * monitorArrival, .87, redesign), .52, infra), between(3 * (1 - settle), -3, infra));
    refresh.style.clipPath = `inset(0 ${((1 - redesign) * 100).toFixed(2)}% 0 0)`;
    alpha(order, blend(p, .662, .714) * (1 - redesign));

    const serverArrival = blend(p, .883, .933);
    const cloudArrival = blend(p, .941, .993);
    alpha(server, serverArrival);
    move(server, 11, 5 - serverArrival * 3, .77 + serverArrival * .23);
    alpha(cloud, cloudArrival);
    move(cloud, 37, -15 + cloudArrival * 5, .77 + cloudArrival * .23);
    drawCable(1, span(p, .866, .926), blend(p, .863, .885));
    drawCable(2, span(p, .927, .988), blend(p, .926, .947));
    captions(p);
  };
}

function DataCables() {
  return (
    <svg className="service-cables" viewBox="0 0 640 400" preserveAspectRatio="none" aria-hidden="true">
      {[
        "M 144 215 C 210 215 227 249 297 249 S 356 215 441 215",
        "M 252 219 H 279 Q 295 219 295 222 H 385",
        "M 418 199 H 477 Q 503 199 503 174 V 166 Q 503 157 518 157 H 558",
      ].map((d) => (
        <g key={d}>
          <path className="cable-base" d={d} />
          <path className="cable-live" pathLength="1" d={d} />
          <circle className="cable-spark" r="4" />
        </g>
      ))}
    </svg>
  );
}

function Phone() {
  return (
    <div className="service-phone" data-object>
      <div className="service-phone-glass">
        <span className="service-phone-camera" />
        <div className="service-app">
          <span className="phone-app-icon"><PackageCheck size={24} strokeWidth={1.65} /></span>
          <strong>Order tracker</strong>
          <p>Track a current order</p>
          <div className="phone-field">Order #1042</div>
          <div className="phone-submit">Check order</div>
        </div>
        <div className="service-notification">
          <MessageSquareText size={17} /><div><b>AERO GPT</b><span>New order enquiry</span></div>
        </div>
        <div className="service-chat">
          <div className="chat-header"><strong>AERO GPT</strong><span>Workflow demo</span></div>
          <p className="chat-prompt">Can you confirm order #1042?</p>
          <p className="service-answer">Order confirmed. I’ll email the customer and pass the order to the team.</p>
          <div className="service-receipt">
            <div><Mail size={13} /><span>Email sent</span><Check size={12} /></div>
            <div><Database size={13} /><span>Order sent to CRM</span><Check size={12} /></div>
          </div>
        </div>
      </div>
    </div>
  );
}

function CrmScreen({ refreshed = false }: { refreshed?: boolean }) {
  return (
    <div className={"crm-screen" + (refreshed ? " crm-refresh" : "")}>
      <div className="crm-top"><b>Aero CRM</b><span>Orders</span></div>
      <div className="crm-content">
        <div className="crm-menu"><span>Orders</span><span>Customers</span><span>Activity</span></div>
        <div className="crm-orders">
          <strong>Incoming orders</strong>
          <div className="order-row order-highlight"><span>Order #1042</span><b>{refreshed ? "Received" : "Order received"}</b></div>
          <div className="order-row"><span>Order #1041</span><span>Confirmed</span></div>
          <div className="order-row"><span>Order #1040</span><span>In progress</span></div>
        </div>
      </div>
    </div>
  );
}

export function DevelopmentSequence() {
  const { root, stage } = useScrollSequence(prepareFilm);
  const globe = useRef<HTMLDivElement>(null);
  const [flowing, setFlowing] = useState(false);

  useEffect(() => {
    const element = globe.current!;
    let visible = false;
    const sync = () => setFlowing(visible && element.hasAttribute("data-flowing"));
    const position = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; sync(); });
    const phase = new MutationObserver(sync);
    position.observe(element);
    phase.observe(element, { attributeFilter: ["data-flowing"] });
    return () => { position.disconnect(); phase.disconnect(); };
  }, []);

  return (
    <div className="development-runway scroll-sequence" ref={root}>
      <div className="development-stage sequence-stage" ref={stage}>
        <div className="development-art" aria-hidden="true">
          <div className="film-globe" ref={globe}><NetworkGlobe active={flowing} /></div>
          <DataCables />
          <Phone />
          <div className="service-computer" data-object>
            <div className="crm-glass"><CrmScreen /><CrmScreen refreshed /></div>
            <div className="crm-base" />
            <span className="crm-incoming"><Check size={14} /> Order received</span>
          </div>
          <div className="service-server infra-device" data-object><Server size={45} strokeWidth={1.15} /><span>Server</span></div>
          <div className="service-cloud infra-device" data-object><Cloud size={60} strokeWidth={1.1} /><span>Cloud</span></div>
        </div>
        <div className="service-captions" aria-hidden="true">
          {services.map(({ title, description }) => (
            <div className="service-caption" key={title} data-caption><p>{title}</p><p><ScrambleText text={description} controlled /></p></div>
          ))}
        </div>
      </div>
      <ul className="sequence-fallback service-fallback">
        {services.map(({ title, description }) => <li key={title}><h3>{title}</h3><p>{description}</p></li>)}
      </ul>
    </div>
  );
}
