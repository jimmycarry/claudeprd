import {
    Controller,
    Post,
    Get,
    Delete,
    Body,
    Param,
    Res,
    HttpStatus,
    Patch,
} from '@nestjs/common';
import { Response } from 'express';
import { AgentService } from './agent.service';
import { ChatRequestDto } from './dto/chat.dto';

@Controller('chat')
export class AgentController {
    constructor(private readonly agentService: AgentService) { }

    /**
     * Start or continue a chat session with SSE streaming
     */
    @Post()
    async chat(
        @Body() body: ChatRequestDto,
        @Res() res: Response,
    ): Promise<void> {
        // Set up SSE headers
        res.setHeader('Content-Type', 'text/event-stream');
        res.setHeader('Cache-Control', 'no-cache');
        res.setHeader('Connection', 'keep-alive');
        res.setHeader('X-Accel-Buffering', 'no');
        res.flushHeaders();

        try {
            for await (const event of this.agentService.streamChat(
                body.message,
                body.sessionId,
            )) {
                res.write(`data: ${JSON.stringify(event)}\n\n`);
            }
        } catch (error) {
            res.write(
                `data: ${JSON.stringify({
                    type: 'error',
                    error: error instanceof Error ? error.message : 'Unknown error',
                })}\n\n`,
            );
        }

        res.end();
    }

    /**
     * Get all sessions
     */
    @Get('sessions')
    getSessions() {
        return this.agentService.getSessions();
    }

    /**
     * Get a specific session
     */
    @Get('sessions/:sessionId')
    getSession(@Param('sessionId') sessionId: string) {
        const session = this.agentService.getSession(sessionId);
        if (!session) {
            return { statusCode: HttpStatus.NOT_FOUND, message: 'Session not found' };
        }
        return session;
    }

    /**
     * Delete a session
     */
    @Delete('sessions/:sessionId')
    deleteSession(@Param('sessionId') sessionId: string) {
        const deleted = this.agentService.deleteSession(sessionId);
        return {
            success: deleted,
            message: deleted ? 'Session deleted' : 'Session not found',
        };
    }

    /**
     * Update session name
     */
    @Patch('sessions/:sessionId')
    updateSession(
        @Param('sessionId') sessionId: string,
        @Body() body: { name: string },
    ) {
        const session = this.agentService.updateSessionName(sessionId, body.name);
        if (!session) {
            return { statusCode: HttpStatus.NOT_FOUND, message: 'Session not found' };
        }
        return session;
    }
}
