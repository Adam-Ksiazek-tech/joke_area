import { Card, Statistic, Row, Col } from "antd";
import {  HeartTwoTone, SmileTwoTone, StarFilled, StarTwoTone, ArrowUpOutlined, ArrowDownOutlined } from "@ant-design/icons";

import { QRCode } from 'antd';
import { Message } from "@/types/diax";


type Props = {
    messages: Message [];
}

export default function SumValue({ messages }: Props) {
    // const sum = messages.reduce((acc, msg) => {
    //     const val = parseInt(String(msg.text_value), 10);
    //     return acc + (isNaN(val) ? 0 : val);
    // }, 0);

    
    const sum = messages
        .filter(m => m.text_value)    
        .map(m => Number(m.text_value))    
        .reduce((a, b) => a + b, 0)

    return (        
        <Card size="small" className="mb-4">            
            
            <Statistic
                title="Sum of diax"
                value={sum}                
            />
            <QRCode
                errorLevel="H"
                value={String(sum)}                
                icon="https://gw.alipayobjects.com/zos/rmsportal/KDpgvguMpGfqaHPjicRK.svg"
            />
        </Card>
    );
}