"use client";

import { useEffect, useState } from "react";

import { UploadOutlined } from '@ant-design/icons';

import { Button, Upload, Space } from 'antd';

import { Form, Row, Col, Input, Typography, message } from "antd";

const { Title, Paragraph, Text } = Typography;

import Crosshair from '@/components/Crosshair';
import { isArgumentsObject } from "util/types";

export default function DiaxCrosshair() {

    const [counter, setCounter] = useState(1);
    const [mousePosition, setMousePosition] = useState({x: 0, y: 0});
    const [isActive, setIsActive] = useState(true);
    
    const handlerIncrement = () => setCounter(counter + 1);
    const handleMouseMove = (event) => {
        setMousePosition({
            x: event.clientX,
            y: event.clientY,
        });
    };
    const toggleVisibilityCounter = () => setIsActive(prevValue => !prevValue)

    useEffect (() => {
        window.addEventListener('mousemove', handleMouseMove);
        
        return () => {
            window.removeEventListener('mousemove', handleMouseMove);
        };
    }, [])

    const handlerDecrement = () => setCounter(prevValue => {
        // console.log(`prevValue: ${prevValue}`);
        // console.log('render');
        return prevValue - 1;
    });

    const crosshairComponent = isActive
        ? <Crosshair x={mousePosition.x} y={mousePosition.y} />
        : null;
    
    return (
        <>
            <main className="diaxExportRanking" style={{ padding: 24 }}>
                <Title level={3}>Crosshair</Title>
            </main>
            <Row className="
                flex items-center justify-between
                md:flex-row md:items-center md:justify-between
            ">
                <Space className="m-0">
                    <p>counter: { counter }</p>
                </Space>
                {/* {isActive && (
                    <Crosshair
                        x={mousePosition.x}
                        y={mousePosition.y}
                    />
                )} */}

                {crosshairComponent}


                <div className="
                    flex gap-4
                    md:justify-end
                ">
                    <Button type="dashed" onClick={toggleVisibilityCounter}>Crosshair</Button>
                    <Button type="primary" onClick={handlerIncrement}>Increment</Button>        
                    <Button type="primary" onClick={handlerDecrement}>Decrement</Button>                
                </div>            
            </Row>
        </>
    )
}


